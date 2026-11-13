# Verification

Load this before claiming any workbench, prototype, experiment, or promotion is done. Build success alone is not a surface pass. Report every check actually exercised and name every unverified surface explicitly.

## Functional checks

- Workbench specimens and Applied Prototype render the same real shared implementation: make one shared-source edit and confirm it propagates to both surfaces.
- **Styled fidelity, not just shared code:** preview and applied documents must both have successfully loaded tokens.css and components.css and render the same component module, with positive expected computed styling and parity across surfaces (e.g. collection root/list/cards grid, border and padding; form root/fields grid, input padding, submit hit height ≥44px) under identical selection and numeric viewport. Mere mounted DOM or a variant class string is not a pass. Prove alternative geometry with measured positions or expanded computed tracks (compact one column vs editorial multiple columns at 1440px; editorial form collapses to one column on 390px), including the empty state. Serving components.css as 404 must show a visible component-stylesheet failure with an empty specimen root; restoring it and explicitly reloading/remounting must return styled rendering. The shell document must not load project token/component resources by importing the registry (inspect per document/frame, not a flattened page-wide list). A static fixture-CSS change may prove fixture isolation only — label it static fixture CSS, not compiler-driven token identity.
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

- **First-screen hierarchy gate:** on a pristine default page, the selected title/purpose, compact controls, and the top of the real baseline preview are reachable in the first screen; Definition details and Experiment fields are not between the title and preview. At desktop both preview tops are in view; on stacked mobile the first specimen shows visible rendered content, not merely a caption at the fold.
- **Disclosure gate:** Conditions/Definition/Experiment default closed; Components is open on desktop initial load and closed on narrow initial load; Saved experiments default closed. Native keyboard Enter/Space and touch open/close each summary; summaries have ≥44px targets; no invisible controls are tab stops while closed; opening/closing a disclosure or host resize does not navigate iframe documents or reset the comparison/choice.
- **Heading/active gates:** record actual computed page/selected/panel/metadata font size, line height, and weight and require a clear descending hierarchy with semibold headings against ordinary-weight metadata. The active catalog marker follows initial default, catalog navigation, specimen-select navigation, and saved-record replay (update in place so keyboard focus is retained; search hiding the selection does not change it; clearing search restores the marker). Read screenshots to judge grouping and remove-test quality — numeric sizes alone are not a design verdict.

- **Macro:** grouping, gutters, content-aware columns, preview/docs proportions, no document-level horizontal overflow, no cumulative shrink on resize.
- **Micro:** box model, label/control alignment, table cell insets, single visible focus ring in correct focus order, glyph size separate from hit area.
- **Layout vs display:** iframe numeric layout width/height stay truthful while "Fit" display scaling (labelled separately) uses `min(1, availableWidth / layoutWidth)`; both comparison sides share equal displayed scale. Resize desktop → mobile → desktop and confirm the original scale recovers within browser rounding, with no reload merely from resizing.
- **Resilience:** long type/token strings neither fragment into overlapping columns nor break labels; internal scrolling regions stay reachable; keyboard navigation works; coarse-pointer/touch rows and labels are ≥44px; reduced motion is respected; actual 200% browser zoom is exercised (device scale factor or CSS zoom is not browser zoom — if browser zoom cannot be driven, name it unverified).
- Comparison preserves identical fixture/state/theme/numeric layout viewport unless an explicit independent variable is recorded.
