---
'token-engine-builder': minor
---

Refactor prototype-workbench onto DTCG token authority with a bundled browser pair and single CLI: sandbox/shell tokens now live in `tokens/<ns>/*.tokens.json`, compile through Style Dictionary (`compileCssDictionary`) into `build/workbench.js` + `build/workbench.css`, and trial briefs are DTCG-first revision proposals. `grid.mjs` and the public `color-tools` script consolidate into `workbench.mjs` (`build` / `grid` / `--help`); prebuilt pages stay install-free while rebuilding edited sources needs an existing Vite 8 toolchain. `design-tokens` gains a conditional workbench-evidence reference for guarded adoption.
