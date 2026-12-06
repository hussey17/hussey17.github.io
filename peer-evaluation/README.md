# CS 365 project peer evaluation

The form is a static page (`index.html`, `motifs.js`, `config.json`) served by
GitHub Pages at `https://hussey17.github.io/peer-evaluation/`. Responses are
saved to a Google Sheet by the Apps Script in `backend/apps-script.gs`.

## Where responses go

The **Responses** tab of the Google Sheet holding the script. There's one row
per person rated (the student plus each teammate). If a student resubmits,
their earlier rows are kept and marked `superseded`. Filter `status` to
`current` to see the latest answers.

## Changing projects or rules

Edit `config.json`. The Apps Script has its own copy of these settings, so
paste the same values into `CONFIG` in the script, then redeploy it:
Deploy → Manage deployments → edit → Version: New version.

## Running it locally

```bash
python3 backend/server.py
```

Then open http://localhost:8365. With `"submitUrl"` empty in `config.json`,
responses are saved to `backend/data/` (never committed). With it set,
submissions go to the Google Sheet, even from localhost.
