---
'token-engine-builder': patch
---

Fix four token-engine defects. `extract --audit-baseline --out-baseline <path>` no longer overwrites its JSON baseline with the Markdown report when the path has no `.json` suffix; the report is written beside it as `<path>.md`. `token-engine --help` now describes `sync` as audit-then-compile and gives `generate` its real summary. `diagnose` rebuild advice names the inspected `--tokens` and `--out` paths instead of the hardcoded `tokens`/`build` defaults. `ARCHITECTURE.md` no longer lists a `guard.ts` export that does not exist.
