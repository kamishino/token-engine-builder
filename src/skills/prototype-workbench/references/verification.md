# Verification

Load this before claiming any workbench, prototype, experiment, or promotion is done. Build success alone is not a surface pass. Report every check actually exercised and name every unverified surface explicitly.

## Functional checks

- Workbench specimens and Applied Prototype render the same real shared implementation: make one shared-source edit and confirm it propagates to both surfaces.
- Every declared variant/state/theme/fixture selection and route link resolves the named render; missing IDs, assets, components, or token outputs show explicit errors, never silent fallback.
- Saved experiments reopen after clearing browser storage (fresh context); browser export is never claimed as project Save.
- Malformed, unknown-schema, or unsafe imported data and ID collisions do not execute strings or mutate existing canonical files.
- Acceptance alone leaves canonical source unchanged; explicit promotion changes only the chosen implementation through its owner, preserves rejected learning, and is verified on representative pages. No Git mutation occurs.
- If postMessage is used, messages with wrong origin, wrong window source, or invalid payload produce no effects; otherwise mark protocol checks N/A.

## Resource/identity checks

- From each document's actual resource list: the shell has no project token/style/font imports; preview and Applied Prototype have no shell/manager assets (unless the consumer independently owns them). Change token inputs through the compiler and confirm project surfaces restyle while the shell does not; change shell styling and confirm project surfaces are unchanged.
- Block each required CDN asset and exercise the real Retry of the same pinned profile, confirming the explicit unavailable state. Confirm a raw unconfigured asset copy shows the missing-registry integration error, not fake "ready" specimens.

## Runnable native fixture and repository smoke seam

`evals/files/native/` ships one small runnable native integration (registry, real form/collection modules, component CSS, static token CSS, a chrome-free applied page, and a saved version-2 record). To exercise it as a temporary consumer: copy that fixture's contents into a writable consumer root, copy `assets/workbench-shell.html` and `assets/specimen-preview.html` next to `registry.js` without editing the installed skill, and serve the root over loopback HTTP (an existing consumer server or the repository harness). Never depend on external project paths.

In this repository, `npm run smoke:prototype-workbench` runs the public-browser regressions against the built package (default mode is dependency-stubbed — it proves template logic, not library styling; `--cdn` proves the real pinned library, focus, touch, and Retry). `npm run build -- prototype-workbench` followed by `npm run smoke:prototype-workbench` exercises the shipped copy bit-for-bit as installed. A missing browser is an explicit prerequisite error, not a pass; real-CDN failure is reported separately with the failing URL.

## Geometry checks

Inspect both surfaces at desktop and mobile widths (e.g. 1440×900, 1024×768, 768×1024, 390×844). If the workbench has a collapsible sidebar, exercise open and closed after transitions settle; a starter with no collapsible sidebar advertises no such state.

- **Macro:** grouping, gutters, content-aware columns, preview/docs proportions, no document-level horizontal overflow, no cumulative shrink on resize.
- **Micro:** box model, label/control alignment, table cell insets, single visible focus ring in correct focus order, glyph size separate from hit area.
- **Layout vs display:** iframe numeric layout width/height stay truthful while "Fit" display scaling (labelled separately) uses `min(1, availableWidth / layoutWidth)`; both comparison sides share equal displayed scale. Resize desktop → mobile → desktop and confirm the original scale recovers within browser rounding, with no reload merely from resizing.
- **Resilience:** long type/token strings neither fragment into overlapping columns nor break labels; internal scrolling regions stay reachable; keyboard navigation works; coarse-pointer/touch rows and labels are ≥44px; reduced motion is respected; actual 200% browser zoom is exercised (device scale factor or CSS zoom is not browser zoom — if browser zoom cannot be driven, name it unverified).
- Comparison preserves identical fixture/state/theme/numeric layout viewport unless an explicit independent variable is recorded.

Read actual screenshots in addition to DOM measurements for any geometry claim. State prerequisites (fixtures, servers, browser tooling) in the verification report; when a prerequisite is unmet, report that branch as unverified rather than substituting a fake pass.
