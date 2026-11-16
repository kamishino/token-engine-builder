---
'token-engine-builder': minor
---

Ship one shared Kami presentation for the skill surfaces, with local upstream resources and complete HTML scaffolds:

- New `src/shared/templates/kami-ui/` (native templates, presentation CSS, `createUiButton`/`createUiField`, `CONTRACT.md`) layered over pinned Basecoat 1.1.0 vendor bytes with an integrity record; packaged into consuming skills and their scaffold snapshots, so no UI CDN or npm install is needed.
- The planning review is a complete authored `review-document.html` bound by planner logic, with Basecoat Tabs owning keyboard/panel behavior and style framing transplanting the bound parts instead of rebuilding them; the visualizer and diagnostic report are template-driven in the same presentation.
- Prototype scaffolds ship a working neutral `pages/foundation.html` plus the `ui/` snapshot; project actions bind behavior while the shared presentation stays untouched, so consumer styling can be refined without editing tool chrome.
- Fixed two real defects found while verifying: the review server retried a failed render forever, and deploy freshness could misreport a just-built skill as stale on Windows timestamp granularity.
