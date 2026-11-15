---
'token-engine-builder': minor
---

Add website structure planning and multi-page prototyping:

- New `website-planning` skill: purpose and goals → sitemap → goal-backed required page types → journeys and required states → confirmed `docs/website-plan.md`, with no styling or build work.
- `prototype-workbench` gains a whole-website route with `style-trial` and `website-overview` stages, a developer-facing sitemap/coverage section, and hash-routed pages that share journey state until refresh.
- `components/website.js` adds descriptor validation, website preview routing and the overview renderer; preview now accepts either `renderPreview` or a `website` descriptor, with page-grid guides re-measured after every page change.
- New `electronics-store` worked example covering seven destinations, an external payment boundary, cart/checkout simulation and a sample confirmed plan.
