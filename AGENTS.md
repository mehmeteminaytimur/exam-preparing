# Project instructions

- Preserve the Vanilla JS ES Modules architecture. No framework or backend without approval.
- Keep IndexedDB as the storage adapter; Firebase is a separate future milestone.
- Do not hardcode question banks in application logic. Question banks are JSON, schema version 1.
- Reject malformed data atomically; do not silently fix syntax, types, unknown fields, answer indices, duplicate keys or duplicate IDs.
- Escape all imported text before rendering HTML; never evaluate imported text as code.
- Never rewrite existing questions, options, answers, explanations or sources without explicit request.
- Preserve OS quiz visual design, responsive layout, Turkish UI, theme, learning/exam feedback timing, per-course progress and wrong-only retry.
- Update schema, validator, examples, prompts and tests together when format changes.
- Run npm test and browser smoke/manual flows before delivery; report any unverified browser behavior.
