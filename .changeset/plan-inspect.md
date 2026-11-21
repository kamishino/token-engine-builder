---
'token-engine-builder': minor
---

Add `sitemap-review.mjs inspect --plan <file.md> [--json]`, a read-only command that validates a website plan and prints its revision, page counts, required pages by type, journeys and representative set. `workbench.mjs build --site-plan` now prints the plan path and revision it bound. The site-plan and prototype instructions point at these instead of a library call an agent could not run.
