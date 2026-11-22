---
'token-engine-builder': minor
---

Give prototype workspaces project-owned inputs and a maintainable shell. Fonts now come from `src/project/workbench.json` (font links written into both documents, plus the Typography trial pairings) and icons from `src/project/icons.ts`, so a project no longer edits shell files to add either. `scaffold` stamps each workspace with `.workbench-scaffold.json`; the new read-only `workbench.mjs status` reports every shell file as current, outdated, edited or missing, and `workbench.mjs upgrade` replaces only untouched shell files, refusing when an edited file also changed in the package (`--adopt` stamps workspaces created before stamping). The spacing-evidence helper now measures a specimen that carries the target class itself, the grid note reads its edge padding from the page, and the preview surface sends `noarchive`.
