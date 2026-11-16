---
'token-engine-builder': minor
---

Repair lifecycle logic found by the ecosystem audit and deepen two seams:

- Audit evidence now names the exact policy it satisfies: a stamp must cover the requested themes and meet or exceed both requested WCAG/APCA floors, sync/build share that gate, and any completed failed audit invalidates earlier evidence. Dry runs still change nothing.
- Importing the bundled engine's pure helpers no longer runs the CLI, whatever the caller's filename; only the real entry points dispatch.
- The project-local engine installation now includes the visualizer, diagnostic-report and shared Kami presentation templates, and publication verifies the pinned vendor bytes against `integrity.json`.
- Diagnosis treats a missing `tokens.config.json` as optional over an authored tree, points contrast/coverage gaps at authored JSON, and the token create route audits only after a reviewed bootstrap.
- Planning review saves commit and acknowledge one ordered state: repeated saves work without reload, only changed token leaves are written, own saves never look like external conflicts, and failed publication rolls owned sources/output back.
- Review exports preflight hub markers; proposal reviews use a distinct name; style trials require their declared representative pages; overviews show required states and factual availability instead of unverified confirmation.
- Skill discovery metadata now distinguishes planning, prototyping, token work and missing prerequisites; bare review requests stay read-only until a facilitated review is authorized.
