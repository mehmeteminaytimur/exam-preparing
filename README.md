[🇬🇧 English](./README.md) | [🇹🇷 Türkçe](./README.tr.md)

# Exam Preparation

A reusable, AI-independent quiz platform for exam preparation. Generate question banks from lecture materials with any AI assistant, import validated JSON, and study without changing the application code.

**No account, server, API key, or build step.** Course data and quiz progress are stored in IndexedDB on the current browser and origin. Firebase integration is intentionally deferred.

## Quick start

1. Open the hosted app and choose **JSON içe aktar** (Import JSON).
2. Import a UTF-8 .json file or paste the JSON text.
3. Validate the format and import the bank as a new course, append to an existing course, or replace a bank.
4. Select a topic, difficulty and question count, then start learning or exam mode.

Use **AI soru üretme promptu** to download the ready-made prompt for any AI assistant. You can find the JSON example and schema in `examples/template.json` and `schemas/question-bank.schema.json`.

## Deploy on GitHub Pages

- Unzip the release.
- Upload the **contents** of the project folder (index.html, css/, js/, schemas/, examples/, prompts/, etc.) to the root of your GitHub repository. Keep the directory structure intact. Replace the old standalone index.html.
- In Settings → Pages, choose Deploy from a branch → main → / (root).
- Visit your GitHub Pages URL after deployment.

For local development, run `python3 -m http.server 8000` from this folder and open http://localhost:8000. ES modules should be served over HTTP(S), not opened by double-clicking index.html from the filesystem.

## Features

- Multiple personal courses; rename, delete, append, replace and export as JSON.
- Strict, all-or-nothing import: malformed syntax, duplicate object keys, unknown or missing fields, wrong types, duplicate IDs, invalid answers and invalid options are rejected.
- Maximum 2,000 questions per bank and 5 MiB (including pretty-printed export). UTF-8 .json only.
- Learning and exam modes, shuffled questions and choices, topic/difficulty filters and question count.
- Automatic IndexedDB persistence, one resumable session per course, completed result summaries, topic analysis and wrong-only retry.
- Mobile-responsive OS quiz design; dark/light theme.
- Sample banks: Operating Systems (50 questions), İslam Mezhepleri (100 questions), plus a minimal template. Original question wording, options, correct answers, explanations and page references are preserved. Difficulty metadata on the OS bank was assigned for the new filter.
- User-supplied text is rendered escaped, not interpreted as HTML.

## Schema rules

The app supports schemaVersion 1 only. All properties listed in the schema are required; source may be null when no source exists. IDs are positive safe integers; correctIndex is zero-based; options contain four distinct nonblank strings. Unknown keys are rejected at every level. The runtime validator also rejects duplicate object keys (including escaped equivalent keys), non-ascending page ranges, IDs duplicated across questions, normalized duplicate option text, malformed UTF-8 and file/serialized size limits. JSON Schema alone does not express all of these semantic and file-size checks.

Import performs **no automatic repair**. When appending a valid bank, only colliding IDs are remapped so existing IDs and sessions remain valid; language must match. Replacement resets the active session and preserves historic aggregate result summaries. Historical attempts do not keep full old bank snapshots.

## Data and privacy

IndexedDB is browser- and origin-specific. No server sync or authentication; browser clearing, private browsing limits and switching domains can make local data unavailable. Export each bank before deleting or changing internet addresses. JSON exports contain course/questions, not session or history. Progress from the old standalone OS quiz is not automatically migrated. Quiz content is not sent to an AI or external service.

## Project architecture

| Directory / module | Responsibility |
|---|---|
| index.html, css/ | Responsive UI and entry point |
| js/app.js | Navigation, action orchestration |
| js/ui.js | Escaped HTML views |
| js/json-validator.js | Strict parsing, schema and semantic validation |
| js/course-manager.js | Course mutations |
| js/quiz-engine.js | Session, shuffle, scoring, filters |
| js/storage.js | IndexedDB adapter boundary |
| js/import-export.js | File download |
| schemas/ | Versioned JSON Schema |
| examples/ | Example question banks |
| prompts/ | Reusable AI prompt |
| tests/ | Automated unit tests |

## Testing

Node.js 20+ is required only for tests; no package install needed.

```sh
npm test
```

Serve the repository and open /tests/browser-smoke.html in a real browser to run the IndexedDB smoke test. It creates and removes a temporary test course on the same origin. For manual UI verification: import both examples, start learning and exam, reload and resume, change an exam answer, finish, retry wrong questions, export/import, check mobile and dark mode.

## Roadmap

- Optional Firebase authentication and Firestore sync using a separate storage adapter.
- Shared/public question banks and cross-device history.
