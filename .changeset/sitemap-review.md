---
'token-engine-builder': minor
---

Add a read-only sitemap review to `kami-design-site-plan`:

- New `sitemap-review.mjs` command with `export` (revision-stamped `sitemap.html` plus FreeMind `.mm` snapshot, staged atomic write, refusal on non-empty output) and `serve` (localhost live preview that follows validated edits and retains the last-valid view behind an error banner).
- Present proposed structure through the review surface before confirmation: read back the source path and revision, open the actual rendered view, and record the human reaction as accepted, adjusted, or explicitly autonomous. A review never counts as approval.
- Add the `references/sitemap-review.md` workflow, review terms to the glossary, a `site-plan-review` evaluation case, and user-guide coverage.
