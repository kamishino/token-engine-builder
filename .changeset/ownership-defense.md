---
'token-engine-builder': minor
---

Move token ownership to authored JSON and make the engine the only writer of derived output.

`generate` now bootstraps only into a fresh destination; `sync` audits and compiles without retargeting or regenerating tokens; the setup skill installs a project-local engine instead of relying on a target Style Dictionary configuration; and the templates become a sparse shared baseline with `themes/<name>/` overlays plus a Sass bridge (`tokens.scss`).
