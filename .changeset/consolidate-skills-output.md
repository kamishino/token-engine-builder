---
'token-engine-builder': minor
---

Consolidate published skill output into one committed `skills/` tree. `npm run build` now stages per-skill Vite passes into a temp directory and atomically publishes self-contained `skills/<skill>/` packages (generated output committed for zero-build install). The checkout `bin/token-engine` points at `skills/design-tokens/scripts/token-engine.mjs`; the legacy `dist/` tree (including `dist/cli/`) is removed. Release packaging, deploy linking, and all smoke proofs consume `skills/`; freshness stamps moved to the private `node_modules/.cache/token-engine-builder/` cache. Root `build/` consumer token output is untouched.
