# Results — 2026-11-14 reference-driven run

Method: fresh run of the built `skills/prototype-workbench` skill against
this scenario and `reference.png` (1400×4446 source pixels; the chat display
does not establish a viewport). The scenario prompt is the human direction
instruction: it fixes sans typography with an estimated scale and full
observed-homepage coverage, which is how the skill's confirm-direction gate
was satisfied for this run. Direction recorded in the workspace
`reference-analysis.md`.

Built: Dnipro-M storefront Design System + full observed-homepage Preview
(`…/`.prototype-workbench/`), copying the published template and adapting
tokens/renderers (orange accent, charcoal/white surface, red discounts,
disclosed Fira Sans substitute, estimated type scale). Inventory: 27 types
(8 atoms + 10 molecules + 9 organisms) + StorefrontTemplate + DniproHomepage
instance; 16 products, 3 promo panels, 5 news panels, 8 named categories,
map placeholder, newsletter, footer.

Verification (HTTP over Chromium, zero console errors): Preview renders all
10 observed regions with 16 product instances; Buy increments the local cart
exactly once; newsletter rejects invalid email and states "Prototype only:
no subscription was sent" for valid input. No horizontal overflow at
1440×900, 390×844, 320×844 in both catalog and Preview.

Two local smoke-run styling bugs were found and fixed in the run (both in the
smoke consumer's own styles, not the skill template): a flex utility header
and a fixed-ratio product grid that overflowed narrow viewports.

Disclosures: font face is an estimated bold sans substitute (exact original
unknown); all values are estimates; mobile breakpoints are proposed, not
recovered; imagery is labeled placeholder content in the demo (real
subject-matched photography left to a follow-up run); contrast ratios not
programmatically measured; search-filter interaction not exercised (no
search control in this run's Preview).

Workspace service `dnipro-smoke4` (owned, left running):
`http://127.0.0.1:49840/` dashboard and `http://127.0.0.1:49840/preview.html`.

## Confirmed analyzer rerun — 2026-11-14

This rerun supersedes the earlier pass claim above, not its historical record.
The earlier scenario prompt was not sufficient human confirmation, and its
placeholders/search omission did not satisfy scenario fidelity.

The current model inspected the original reference, presented the analysis,
and paused with the ask tool. Human answers: direction confirmed; agent to
choose best font; disclosed substitute imagery allowed. Selected Manrope,
not claimed to be the recovered original font. Existing constructor code and
assets were reused after inspection, not presented as fresh extraction.

Persistent workspace: `.prototype-workbench/analyzer-confirmed-20261114/`.
Detailed analysis, decisions, inventory/provenance and measurements:
`reference-analysis.md` in that workspace. Screenshots under `screenshots/`.
Dashboard http://127.0.0.1:51342/ ; Preview
http://127.0.0.1:51342/preview.html . Owned service
`analyzer-confirmed-review` is left running; its workspace is retained.
Launch: `python3 -u -m http.server 0 --bind 127.0.0.1 --directory
"C:/Users/toanh/Desktop/Projects/kami-skills/token-engine-builder/.prototype-workbench/analyzer-confirmed-20261114"`.
Agent invoked the user-visible browser opener.

Observed: 28/28 populated catalog mounts (27 types + template); shared
homepage has 16 product cards, 3 promo panels, 5 news panels, 8 categories,
real local photos/logo/map. Buy0→1→2, search matching/empty/reset and
newsletter invalid/valid no-send paths exercised over HTTP. No page errors.
Both surfaces have no document overflow at1440/1024/768/390/320.
All nine color-format/step-count combinations remain single-row ramps.
Preview presets match actual iframe inner dimensions.
At1400: product content1144px, four268.75px tracks,23px gaps,0px card radius.
News mosaic uses a genuine two-row large cell. Manrope loaded.

Limitations: photography is disclosed stock/Commons stand-ins, not official
product matches; backgrounds/crops and some repeated imagery diverge from
the screenshot. Overall proportions are not pixel-certified. Mobile is
proposed; coordinates/prices/ratings are representative. Fullscreen was not
exercised. Body contrast16.41:1 passes; white-on-orange actions3.22:1 FAIL
normal-textAA and were not silently recolored. Therefore this is an
exercised technical smoke, NOT a strict fidelity/accessibility acceptance.

## Palette and token-consistency refinement — 2026-11-14

Same retained consumer workspace and review service at http://127.0.0.1:51342/.
Applied the approved all-role palette, evidence badges, intended contrast-pair
matrix, single grid table, Typography-first order and four-tile visual overview
to both the built starter and consumer. Consumer retains all28 populated mounts
(27 reusable types plus template), Manrope, shared components and imagery.

Observed in Chromium: starter14/14 semantic colors, consumer21/21, no missing
role rows; feedback included and no parenthetical "(proposed)" labels.
One grid table with3 measured layout rows. Starter1080/24 grids report
528/344/252px tracks. Overview changes from3 to2 to1 columns across the
specified breakpoints, with no document overflow at1440/1024/768/390/320
on either catalog. Format/count controls and return from Preview exercised.

Consumer's shared buttons now compute8px/24px padding; fields, badges,
buttons and cards compute0px radius in catalog and Preview. At1400 the
actual product content remains1144px/four268.75px tracks/23px gutters.
Footer grid padding48px24px desktop and48px16px mobile; footer note16px24px
desktop. Buy, search match/empty/reset and newsletter invalid/valid no-send
paths exercised after integration. Page errors0.

Disposable copied workspace proved actual token propagation: padding32px,
radius2px and spacing40px reached isolated specimens, overview and Pages.
Contrast fixtures #777777/white→4.48 AA fail, #767676/white→4.54 AA pass;
alpha input→Unavailable. Canonical consumer palette was not mutated.
Existing white/orange failure remains visible at3.22:1; no acceptance claim.

Build, helper tests6/6, authored JS/CSS lint, authored formatting check and
package contract smoke passed. Full repository suite/lint not re-run.
Screenshots: screenshots/bento-1440.png and screenshots/bento-320.png.
Prior image-substitution/full-fidelity limitations remain applicable.
