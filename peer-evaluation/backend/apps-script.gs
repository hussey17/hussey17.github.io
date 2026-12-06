/**
 * CS 365 peer evaluation — Google Apps Script backend.
 *
 * Saves each submission to the "Responses" tab of the Google Sheet this script
 * is attached to: one row per person rated (the student themself + each teammate).
 *
 * Setup (once):
 *   1. Create a Google Sheet, then Extensions → Apps Script.
 *   2. Replace the editor contents with this file and click Save.
 *   3. Deploy → New deployment → type "Web app".
 *        Execute as: Me      Who has access: Anyone
 *   4. Authorise when asked, then copy the Web app URL (ends in /exec) into
 *      "submitUrl" in peer-evaluation/config.json.
 *
 * After editing this script later: Deploy → Manage deployments → edit (pencil)
 * → Version: New version → Deploy. The URL stays the same.
 *
 * A student who submits again is asked to confirm; their earlier rows are kept
 * but marked "superseded", so nothing is ever deleted. Filter the status column
 * to "current" for the latest answers.
 */

// Copied from config.json — keep the two in sync if projects or rules change.
const CONFIG = {
  "groupSize": {
    "min": 2,
    "max": 5
  },
  "roll": {
    "pattern": "^[0-9]{8}$",
    "hint": "8 digits, e.g. 26100123"
  },
  "description": {
    "minWords": 15,
    "maxWords": 400
  },
  "projects": [
    {
      "id": "langchain-practices",
      "name": "LangChain Practices",
      "title": "LangChain best practices"
    },
    {
      "id": "pr-review-cost",
      "name": "PR Review Cost",
      "title": "PR Review Cost"
    },
    {
      "id": "build-failure-prediction",
      "name": "Build Failure Prediction",
      "title": "On the Conclusion Validity of Build Failure Prediction Techniques on Varying Batching Mechanisms"
    },
    {
      "id": "gso-trajectory-mining",
      "name": "GSO Trajectory Mining",
      "title": "GSO process/trajectory mining: cost and failure analysis"
    },
    {
      "id": "ai-developers-workflow",
      "name": "AI Developers' Workflow",
      "title": "AI developers' workflow"
    },
    {
      "id": "mining-leaderboards",
      "name": "Mining Leaderboards",
      "title": "Promises and Perils of Mining Leaderboards"
    },
    {
      "id": "mufti-hci4d",
      "name": "Mufti Lens (HCI4D)",
      "title": "Understanding Technology from the Lens of a Mufti: Design Guidelines for HCI4D"
    },
    {
      "id": "misaligned-skill-intent",
      "name": "Misaligned Skill Intent",
      "title": "Finding misaligned skill intent across GitHub contributors"
    },
    {
      "id": "developers-prompting",
      "name": "Developers Prompting Practices",
      "title": "Developers' prompt engineering practices"
    },
    {
      "id": "skillspector",
      "name": "Skillspector",
      "title": "Analyzing the Skillspector in the Wild"
    },
    {
      "id": "skill-commit-taxonomy",
      "name": "Skill Commit Taxonomy",
      "title": "Skill commit change taxonomy"
    },
    {
      "id": "vision-hierarchies",
      "name": "Vision Hierarchy Recovery",
      "title": "Context Engineering for Recovering Vision Hierarchies"
    },
    {
      "id": "fastapi-di",
      "name": "FastAPI Dependency Injection",
      "title": "FastAPI Dependency Injection patterns"
    },
    {
      "id": "jit-vulnerability",
      "name": "JIT Vulnerability Prediction",
      "title": "JIT vulnerability prediction"
    },
    {
      "id": "skill-card-analysis",
      "name": "Skill-Card Analysis",
      "title": "Replicating \"The State of Documentation Practices of Third-Party Machine Learning Models and Datasets\" on Skills.md files on ClawHub"
    }
  ]
};

const SHEET_NAME = 'Responses';
const HEADERS = [
  'submission_id', 'submitted_at', 'status', 'evaluator_name', 'evaluator_roll',
  'project', 'project_full_title', 'group_size', 'position', 'is_self',
  'evaluatee_name', 'evaluatee_roll', 'rating_1_to_5', 'description',
];
const COL = Object.fromEntries(HEADERS.map((h, i) => [h, i + 1]));
const PROJECTS = Object.fromEntries(CONFIG.projects.map((p) => [p.id, p]));
const ROLL_RE = new RegExp(CONFIG.roll.pattern);
const NAME_RE = /^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u;
const MAX_BODY_CHARS = 256 * 1024;
const MAX_DESC_CHARS = 6000;

// ---------- HTTP ----------

function doGet() {
  return reply({ status: 200, ok: true, message: 'CS 365 peer evaluation endpoint is running.' });
}

function doPost(e) {
  const body = (e && e.postData && e.postData.contents) || '';
  if (!body) return reply({ status: 400, error: 'Empty submission' });
  if (body.length > MAX_BODY_CHARS) return reply({ status: 413, error: 'Submission too large' });

  let payload;
  try { payload = JSON.parse(body); } catch (err) { return reply({ status: 400, error: 'Invalid JSON' }); }

  const { errors, clean } = validate(payload);
  if (errors.length) return reply({ status: 400, errors });

  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (err) {
    return reply({ status: 503, error: 'The form is busy. Please try again in a moment.' });
  }
  try {
    const sheet = getSheet();
    const previous = currentRowsFor(sheet, clean.evaluator.roll);
    if (previous.rows.length && payload.replace !== true) {
      return reply({ status: 409, duplicate: true, previous_submitted_at: previous.submittedAt });
    }
    previous.rows.forEach((r) => sheet.getRange(r, COL.status).setValue('superseded'));

    const id = Utilities.getUuid().replace(/-/g, '');
    const now = new Date();
    const rows = clean.evaluations.map((ev) => [
      id, now, 'current', clean.evaluator.name, clean.evaluator.roll,
      clean.project.name, clean.project.title, clean.groupSize, ev.position,
      ev.isSelf ? 'yes' : 'no', ev.name, ev.roll, ev.rating, ev.description,
    ].map(cellSafe));
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    return reply({ status: 201, id, submitted_at: now.toISOString() });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- sheet ----------

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    // Keep roll numbers as text so Sheets never reformats them.
    sheet.getRange(1, COL.evaluator_roll, sheet.getMaxRows(), 1).setNumberFormat('@');
    sheet.getRange(1, COL.evaluatee_roll, sheet.getMaxRows(), 1).setNumberFormat('@');
    sheet.getRange(1, COL.submitted_at, sheet.getMaxRows(), 1).setNumberFormat('yyyy-mm-dd hh:mm');
    sheet.setColumnWidth(COL.description, 420);
    sheet.getRange(1, COL.description, sheet.getMaxRows(), 1).setWrap(true);
  }
  return sheet;
}

function currentRowsFor(sheet, roll) {
  const last = sheet.getLastRow();
  const found = { rows: [], submittedAt: null };
  if (last < 2) return found;
  const values = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  values.forEach((row, i) => {
    if (String(row[COL.evaluator_roll - 1]) === roll && row[COL.status - 1] === 'current') {
      found.rows.push(i + 2);
      const at = row[COL.submitted_at - 1];
      found.submittedAt = at instanceof Date ? at.toISOString() : String(at);
    }
  });
  return found;
}

// Stop free text from being read as a spreadsheet formula.
function cellSafe(v) {
  return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
}

// ---------- validation (mirrors the form) ----------

function normName(v) { return String(v == null ? '' : v).trim().replace(/\s+/g, ' '); }
function normRoll(v) { return String(v == null ? '' : v).replace(/[\s-]/g, ''); }
function wordCount(v) { const t = String(v == null ? '' : v).trim(); return t ? t.split(/\s+/).length : 0; }
function nameOk(n) { return n.length >= 2 && n.length <= 80 && NAME_RE.test(n); }

function validate(p) {
  const errors = [];
  const err = (field, message) => errors.push({ field, message });
  if (!p || typeof p !== 'object' || Array.isArray(p)) {
    return { errors: [{ field: null, message: 'The submission was malformed. Please refresh and try again.' }], clean: null };
  }

  const name = normName(p.name);
  const roll = normRoll(p.roll);
  if (!nameOk(name)) err('name', 'Enter your full name (letters only).');
  if (!ROLL_RE.test(roll)) err('roll', `Enter a valid roll number (${CONFIG.roll.hint}).`);

  const project = PROJECTS[p.project];
  if (!project) err('project', 'Choose your course project from the list.');

  let size = p.groupSize;
  if (!(Number.isInteger(size) && size >= CONFIG.groupSize.min && size <= CONFIG.groupSize.max)) {
    err('size', `Group size must be between ${CONFIG.groupSize.min} and ${CONFIG.groupSize.max}.`);
    size = null;
  }

  const peers = Array.isArray(p.peers) ? p.peers : [];
  if (size !== null && peers.length !== size - 1) {
    err('size', `A group of ${size} needs ${size - 1} teammate section(s); received ${peers.length}.`);
  }

  const self = p.self && typeof p.self === 'object' ? p.self : {};
  const people = [{
    position: 'self', field: 'self', rollField: 'roll', isSelf: true,
    name, roll, rating: self.rating, description: self.description,
  }];
  peers.slice(0, CONFIG.groupSize.max - 1).forEach((m, idx) => {
    const i = idx + 1;
    const mm = m && typeof m === 'object' ? m : {};
    const mname = normName(mm.name);
    const mroll = normRoll(mm.roll);
    if (!nameOk(mname)) err(`m${i}-name`, `Enter group member ${i}'s full name (letters only).`);
    if (!ROLL_RE.test(mroll)) err(`m${i}-roll`, `Enter a valid roll number for group member ${i} (${CONFIG.roll.hint}).`);
    people.push({
      position: `member ${i}`, field: `m${i}`, rollField: `m${i}-roll`, isSelf: false,
      name: mname, roll: mroll, rating: mm.rating, description: mm.description,
    });
  });

  const seen = {};
  people.forEach((person) => {
    if (ROLL_RE.test(person.roll)) {
      if (seen[person.roll]) err(person.rollField, `This roll number is already used for ${seen[person.roll]}. Each person should appear once.`);
      else seen[person.roll] = person.isSelf ? 'you' : `group ${person.position}`;
    }
    if (!(Number.isInteger(person.rating) && person.rating >= 1 && person.rating <= 5)) {
      err(`${person.field}-rating`, 'Choose a rating from 1 to 5.');
    }
    const desc = String(person.description == null ? '' : person.description).trim();
    const wc = wordCount(desc);
    if (wc < CONFIG.description.minWords || wc > CONFIG.description.maxWords || desc.length > MAX_DESC_CHARS) {
      err(`${person.field}-desc`, `The description must be between ${CONFIG.description.minWords} and ${CONFIG.description.maxWords} words.`);
    }
    person.description = desc;
  });

  if (errors.length) return { errors, clean: null };
  return {
    errors: [],
    clean: {
      evaluator: { name, roll },
      project: { name: project.name, title: project.title },
      groupSize: size,
      evaluations: people.map((x) => ({
        position: x.position, isSelf: x.isSelf, name: x.name, roll: x.roll,
        rating: x.rating, description: x.description,
      })),
    },
  };
}
