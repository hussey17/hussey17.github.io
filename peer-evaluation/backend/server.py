#!/usr/bin/env python3
"""Local server for the CS 365 course-project peer-evaluation form.

Local test server. Serves the form (the parent folder) and accepts submissions
at POST /api/submit, which the form uses when config.json has no "submitUrl".
The hosted form posts to the Google Apps Script in apps-script.gs instead.

Responses go to backend/data, which is never served over HTTP:
  responses.jsonl  every submission, append-only (audit trail, incl. replaced ones)
  responses.csv    latest submission per student, one row per person rated

Run:  python3 backend/server.py   (set PORT to change the default 8365)
"""
import csv
import json
import os
import re
import threading
import unicodedata
import uuid
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BACKEND = Path(__file__).resolve().parent
PUBLIC = BACKEND.parent
DATA = BACKEND / "data"
LOG_FILE = DATA / "responses.jsonl"
CSV_FILE = DATA / "responses.csv"

CONFIG = json.loads((PUBLIC / "config.json").read_text(encoding="utf-8"))
PROJECTS = {p["id"]: p for p in CONFIG["projects"]}
ROLL_RE = re.compile(CONFIG["roll"]["pattern"], re.ASCII)
ROLL_HINT = CONFIG["roll"]["hint"]
MIN_GROUP, MAX_GROUP = CONFIG["groupSize"]["min"], CONFIG["groupSize"]["max"]
MIN_WORDS, MAX_WORDS = CONFIG["description"]["minWords"], CONFIG["description"]["maxWords"]
MAX_BODY_BYTES = 256 * 1024
MAX_DESC_CHARS = 6000
LOCK = threading.Lock()


# ---------- normalisation & validation ----------

def norm_name(v):
    return " ".join(str(v or "").split())


def norm_roll(v):
    return re.sub(r"[\s-]", "", str(v or ""))


def word_count(v):
    return len(str(v or "").split())


def name_ok(n):
    if not 2 <= len(n) <= 80 or not any(c.isalpha() for c in n):
        return False
    return all(c.isalpha() or unicodedata.category(c).startswith("M") or c in " .'’-" for c in n)


def is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def validate(p):
    """Return (errors, clean). Field ids match the form's element ids."""
    if not isinstance(p, dict):
        return [{"field": None, "message": "The submission was malformed. Please refresh and try again."}], None

    errors = []

    def err(field, message):
        errors.append({"field": field, "message": message})

    name, roll = norm_name(p.get("name")), norm_roll(p.get("roll"))
    if not name_ok(name):
        err("name", "Enter your full name (letters only).")
    if not ROLL_RE.match(roll):
        err("roll", f"Enter a valid roll number ({ROLL_HINT}).")

    project = p.get("project")
    if project not in PROJECTS:
        err("project", "Choose your course project from the list.")

    size = p.get("groupSize")
    if not (is_int(size) and MIN_GROUP <= size <= MAX_GROUP):
        err("size", f"Group size must be between {MIN_GROUP} and {MAX_GROUP}.")
        size = None

    peers = p.get("peers") if isinstance(p.get("peers"), list) else []
    if size is not None and len(peers) != size - 1:
        err("size", f"A group of {size} needs {size - 1} teammate section(s); received {len(peers)}.")

    self_part = p.get("self") if isinstance(p.get("self"), dict) else {}
    people = [{
        "position": "self", "field": "self", "roll_field": "roll",
        "name": name, "roll": roll,
        "rating": self_part.get("rating"), "description": self_part.get("description"),
    }]
    for i, m in enumerate(peers[:MAX_GROUP - 1], 1):
        m = m if isinstance(m, dict) else {}
        mname, mroll = norm_name(m.get("name")), norm_roll(m.get("roll"))
        if not name_ok(mname):
            err(f"m{i}-name", f"Enter group member {i}'s full name (letters only).")
        if not ROLL_RE.match(mroll):
            err(f"m{i}-roll", f"Enter a valid roll number for group member {i} ({ROLL_HINT}).")
        people.append({
            "position": f"member {i}", "field": f"m{i}", "roll_field": f"m{i}-roll",
            "name": mname, "roll": mroll,
            "rating": m.get("rating"), "description": m.get("description"),
        })

    seen = {}
    for person in people:
        r = person["roll"]
        if ROLL_RE.match(r):
            if r in seen:
                err(person["roll_field"], f"This roll number is already used for {seen[r]}. Each person should appear once.")
            else:
                seen[r] = "you" if person["position"] == "self" else f"group {person['position']}"
        if not (is_int(person["rating"]) and 1 <= person["rating"] <= 5):
            err(f"{person['field']}-rating", "Choose a rating from 1 to 5.")
        desc = str(person["description"] or "").strip()
        wc = word_count(desc)
        if wc < MIN_WORDS or wc > MAX_WORDS or len(desc) > MAX_DESC_CHARS:
            err(f"{person['field']}-desc", f"The description must be between {MIN_WORDS} and {MAX_WORDS} words.")
        person["description"] = desc

    if errors:
        return errors, None

    return [], {
        "evaluator": {"name": name, "roll": roll},
        "project": {"id": project, "name": PROJECTS[project]["name"], "title": PROJECTS[project]["title"]},
        "group_size": size,
        "evaluations": [
            {
                "position": x["position"], "is_self": x["position"] == "self",
                "name": x["name"], "roll": x["roll"],
                "rating": x["rating"], "description": x["description"],
            }
            for x in people
        ],
    }


# ---------- storage ----------

def read_log():
    if not LOG_FILE.exists():
        return []
    records = []
    with LOG_FILE.open(encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                records.append(json.loads(line))
            except json.JSONDecodeError:
                continue  # a corrupted line must not take the whole form down
    return records


def latest_by_roll(records):
    latest = {}
    for r in records:
        latest[r["evaluator"]["roll"]] = r
    return latest


def csv_safe(v):
    """Stop spreadsheet apps from treating free text as a formula."""
    s = str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s


CSV_COLUMNS = [
    "submission_id", "submitted_at_utc", "evaluator_name", "evaluator_roll",
    "project", "project_full_title", "group_size", "position",
    "is_self", "evaluatee_name", "evaluatee_roll", "rating_1_to_5", "description",
]


def rebuild_csv(records):
    tmp = CSV_FILE.with_suffix(".csv.tmp")
    rows = sorted(latest_by_roll(records).values(), key=lambda r: (r["project"]["name"], r["evaluator"]["name"]))
    with tmp.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(CSV_COLUMNS)
        for r in rows:
            for e in r["evaluations"]:
                w.writerow([csv_safe(x) for x in (
                    r["id"], r["submitted_at"], r["evaluator"]["name"], r["evaluator"]["roll"],
                    r["project"]["name"], r["project"]["title"], r["group_size"], e["position"],
                    "yes" if e["is_self"] else "no", e["name"], e["roll"], e["rating"], e["description"],
                )])
    os.replace(tmp, CSV_FILE)


# ---------- HTTP ----------

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def translate_path(self, path):
        # Never serve the backend folder (server code, saved responses), however
        # the path is spelled (encoded, "..", "./", different case).
        resolved = Path(super().translate_path(path)).resolve()
        if resolved == BACKEND or BACKEND in resolved.parents or str(resolved).lower().startswith(str(BACKEND).lower()):
            return str(BACKEND / "__blocked__")
        return str(resolved)

    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_json(self, status, body):
        # The status is repeated in the body so the form handles this server and
        # Google Apps Script (which always answers HTTP 200) the same way.
        data = json.dumps({"status": status, **body}).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if self.path.split("?", 1)[0] != "/api/submit":
            return self.send_json(404, {"error": "Not found"})
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = -1
        if length <= 0:
            return self.send_json(400, {"error": "Empty submission"})
        if length > MAX_BODY_BYTES:
            return self.send_json(413, {"error": "Submission too large"})
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return self.send_json(400, {"error": "Invalid JSON"})

        errors, clean = validate(payload)
        if errors:
            return self.send_json(400, {"errors": errors})

        with LOCK:
            records = read_log()
            previous = latest_by_roll(records).get(clean["evaluator"]["roll"])
            if previous and payload.get("replace") is not True:
                return self.send_json(409, {"duplicate": True, "previous_submitted_at": previous["submitted_at"]})
            record = {
                "id": uuid.uuid4().hex,
                "submitted_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "replaces": previous["id"] if previous else None,
                **clean,
            }
            DATA.mkdir(exist_ok=True)
            with LOG_FILE.open("a", encoding="utf-8") as f:
                f.write(json.dumps(record, ensure_ascii=False) + "\n")
            records.append(record)
            rebuild_csv(records)

        self.send_json(201, {"id": record["id"], "submitted_at": record["submitted_at"]})


def main():
    port = int(os.environ.get("PORT", "8365"))
    server = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(PUBLIC)))
    print(f"Peer evaluation form: http://localhost:{port}")
    print(f"Responses are saved in {DATA}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
