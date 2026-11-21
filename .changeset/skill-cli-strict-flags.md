---
'token-engine-builder': minor
---

The skill command entries (`workbench.mjs`, `sitemap-review.mjs`, `workspace-view.mjs`) now share one strict flag parser. `sitemap-review.mjs` accepts `--flag=value`; `workbench.mjs grid` rejects unknown, duplicate and valueless flags with exit 2 instead of ignoring them; usage errors are worded identically across the three. The site-plan review workspace now compares paths the way the prototype does: symlinks are resolved through the deepest existing ancestor and letter case is folded only on Windows and macOS, so Linux no longer refuses a workspace whose path differs from the skill directory only by case.
