---
'token-engine-builder': patch
---

Fix six places where skill instructions contradicted the engine or each other. The `kami-design-tokens` contrast remediation ladder no longer tells agents to re-run `generate` on an authored tree; remedies are reviewed edits to authored aliases or primitive values. The engine entry now exports `oklchToHex`, which the Figma reference imports. The prototype authoring guide shows the real `spacing-evidence.js` import path. Missing-token advice from the engine says a human runs `kami-design-token-setup`. The `sitemap-review serve` help mentions snapshot exports. Three `SKILL.md` files no longer point "above" at a section that follows, and `lint:skills` now checks that and every `Step N (Title)` citation.
