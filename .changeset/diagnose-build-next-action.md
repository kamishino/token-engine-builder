---
'token-engine-builder': patch
---

`token-engine diagnose` now recommends a rebuild whenever a required build artifact (`tokens.css`, `theme.css`, `components.md`, `DESIGN.md`) is missing. Previously a build with four or more surviving files reported the `build-incomplete` finding but still listed no build next action.
