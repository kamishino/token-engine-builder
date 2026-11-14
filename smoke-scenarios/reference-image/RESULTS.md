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

## System foundations refinement — 2026-11-14

Retained current workspace/service http://127.0.0.1:51342/; no deletion of
review files, token-engine adoption, commit or version bump. Updated reusable
source/built package and generation guidance, not just the consumer page.

Dedicated tokens.css owns consumer declarations; workbench-tokens.css owns
chrome. Six stored11-step primitive families per workspace replace semantic
synthetic ramps; exact500 anchors preserved (starter#ffcd70/consumer#f2620f).
5/9/11 changes visible subsets only. All semantic aliases and colors remain
stable across these controls. Numbered dark-2 remains a singleton.
Disposable same-value proof-a/proof-b colors retain distinct authored aliases;
cyclic/missing definitions show Unavailable without guessed provenance.

Observed built starter and consumer catalogs at1920/1600/1440/1024/768/390/320:
no document overflow,24px/16px sandbox insets, responsive palette/specimen
overview, Forms and mono readouts. Fira Code loaded in both. At1600 with
sidebar auto-hidden, stage1550px fits actual1440×900 iframe without horizontal
stage scroll; expansion preference restored on returning to Design System.
Narrow toggle label overflow found and repaired using an accessible icon-only
button. Mobile Escape closes sidebar and returns focus.

Grid comparison has2/3/4/6/12 layouts, canonical1080/24 tracks
528/344/252/160/68px. Specimen overlays do not change box rectangles.
Page overlays follow actual collection grids: consumer4 columns per grid
desktop/2 phone; local Buy remains clickable and cart state survives presets.
Overlay pointer-events:none; independent toggles exercised.

Native Forms checkbox/radio/select, disabled/readonly, invalid/valid local
email and focus paths exercised. Overview icon filtering and selected-state
navigation work; no runtime icon dependency. Local Lucide16-icon assets
include provenance/license. Consumer search match/empty/reset and newsletter
no-send survive shared field migration. Unique catalog IDs checked.

Disposable token changes proved micro control insets32px and icon gaps12px,
macro section64px/footer80px reach actual specimens and Pages. Canonical
consumer content1144px/gap23px/padding8px24px/radius0 remain; footer48px24px
desktop. Action contrast3.22:1 remains FAIL, not recolored.

Checks: authored JS lint, source CSS lint, helper tests6/6, filtered build,
skill lint and package contract smoke passed. Fullscreen and production asset
rights were not re-certified. One malformed browser-test selector caused a
harness diagnostic, not an application error; consumer captured no page errors.
Screenshots include foundations-overview-1600.png and foundations-grid-guides.png.
Existing image/fidelity limitations remain; technical checks are not acceptance.

## Paired generation probes — old skill vs revised skill

Existing-conventions (brownfield, 960px/3-col/20px + canvas→paper fixture):
old 6/6, revised 5/6. Revised run added an unapproved below-600px
single-column rule — a strict preservation failure, not a desktop failure.
Guidance repaired: preserving a grid includes its behavior at unrecorded
widths; a responsive change needs explicit approval. The focused retry of
that probe and the first revised screenshot run both died on an upstream
usage limit before summary/grading; retry results below are the fresh runs.

Screenshot-generation (fresh consumer): old 4/6, revised 6/6 per independent
grading of delivered artifacts. Old skill synthesized ramps at display time
with no tokens.css and no shared form factory; revised stores six 11-step
primitive families with explicit var() semantic aliases and shares Forms
between catalog, overview and Page. Non-discriminating assertions (both
pass): confirmation-before-generation, real-pixel Preview, no unapproved
token adoption. Evidence gap: the revised run claimed captured screenshots
and measured cart/search/newsletter behavior but delivered no PNGs or
browser-evidence file — those claims are unverified, and the old run's
evidence corroboration is stronger. Neither probe claims final design
approval. Full comparisons: convention-comparison.md, screenshot-comparison.md
in the evaluation root (not committed).

## Feedback polish — 2026-11-14

All nine feedback items applied to reusable source/built skill and retained
consumer. Technical names/values render as quiet code chips (141 starter /
139 consumer); Fira Code JS demo and Class/Token headers removed; HEX
display uppercased (#FFCD70 / #F2620F) without changing authored values;
terminal primitive token only in source column with Unavailable errors
preserved; base step bold at recorded anchor (default 500); five Atomic
chips in headings and nav; icon-only Preview toolbar with aria-label/title
and fullscreen/grid state sync.

Grid: framework-first, Bootstrap 5.3-compatible local geometry, then custom.
Measured: iframe1280→1140 outer/12×71/gap24; 1440→1320/12×86/24;
768→720/12×36/24; 390→390/12×8.5/24. Starter 4 regions, consumer 12 regions,
all with real 12-column overlays; collection gap stays 23px. Disposable
fixtures: recorded 700 base bold and subset-visible; invalid 999 errors with
no brand highlight; cyclic/missing aliases Unavailable. Fresh preservation
probe kept supplied 960/3/20 grid (306.67px tracks) without Bootstrap.
Checks: build, helper tests 6/6, contract smoke, ESLint/Stylelint/lint:skills
pass. Fixed alongside: consumer contrast crash (undefined cell), flex/internal
wrapped region overlays, plugin version drift to 2.8.0. Fullscreen enter not
exercised in headless browser; Escape/state sync implemented and unblocked.
Screenshots: feedback-colors.png, feedback-preview-toolbar.webp. Technical
checks are not final design acceptance; 3.22:1 action contrast unchanged.

## Rhythm, spacing and preview round — 2026-11-14

Numbered sandbox spacing replaces t-shirt aliases: spacing-1=4px through
spacing-64=256px (64 computed rows, rhythm 8/16/32/64 desktop, 8/12/24/40
mobile). Ramp RGB/OKLCH labels are compact channels (e.g. `255 0 0`,
`70% 0.15 250°`) with full CSS on hover/focus; shared formatColor unchanged.
One grid authority: Custom Grid System · Bootstrap 5.3-compatible, shared
page-grid.css; component outer boxes snap to integer spans (consumer cards
306px desktop / 171px phone, 24px gutter, categories populated).
Page guide is now one textless continuous overlay (1 overlay, no in-page
legends); Preview status reads identity · 12 columns · gutter · content.
Fullscreen requests on the iframe with honest rejection; native enter/exit
was refused by the headless browser and is NOT verified — rejection path
keeps preset/state with `Fullscreen unavailable` status. Checks: build,
tests 9/9, contract smoke, ESLint/Stylelint/lint:skills pass.

## Mirror controls round — 2026-11-14

Catalog guide overlay now aligns exactly (delta 0px, 12 columns) after
excluding generated overlays from grid-span placement; one consolidated
specimen with composition rows. Control states use measured tokens:
help 7.56:1, disabled tint 4.90:1, read-only 9.86:1 with 4.6:1 border,
success 5.62:1, error 8.51:1, info 5.60:1. OKLCH calculator preserves
base500 and constant source C/H, editable 98/5 endpoints, gamut guard
default on with disclosed chroma reduction; friendly HEX default with
sRGB-fallback honesty. .ramp-full removed; 66 icon-only copy buttons copy
full CSS values with a stable status slot. Floating trial bar + native
modal (typography scale editor + color calculator) outside chapters;
Apply verified live (1 trial group applied — not saved), Reset restores
baseline. Brand baseline typography unchanged until applied; consumer
cart/search/no-send behavior preserved, categories 8, no page errors.
Checks: build, tests 13/13, contract smoke, ESLint/Stylelint/lint:skills
pass. Native fullscreen remains unverified (headless refusal, prior round).

## Scaffold-contract rerun — 2026-11-14

Fresh run with the new scaffold skill: human confirmed direction
before build (Manrope; disclosed stand-in imagery). Workspace
`.prototype-workbench/reference-image-20261114/` scaffolded via
`workbench.mjs scaffold`, authored only in `src/` (Dnipro tokens,
project components, project styles), rebuilt into `public/` with
the repo toolchain. Catalog: 4 project sections, 28 specimens
(27 types + template), generated nav with Atomic chips, focus
lands on aria-labelledby headings. Preview: full homepage —
header, dark hero with orange CTA, 8 category tiles, Акції 8 +
Новинки 8 products, promo mosaic (1 large + 2 stacked), news
mosaic (1 large + 4 small), map, newsletter, footer; 25/25 images load.

Verified over HTTP (Chromium, zero page errors): Buy 0→2 with
aria-live cart announcement; search 16→0 visible with
`Нічого не знайдено. Спробуйте інший запит.` empty state and
restores on clear; newsletter invalid → `aria-invalid` + Ukrainian
error; valid → `Prototype only: no subscription was sent`.
No document overflow at 1440 or 390 in either surface.
Two authoring defects found and fixed in the run (consumer
styles/markup only): missing atomic chips on project headings;
a promo-mosaic section whose wrap was never appended, which
rendered an empty section — caught by mosaic coverage check.

Limitations: Manrope and stock/Commons imagery are disclosed
substitutes; exact font, breakpoints, pixel geometry and
official product photography remain unrecovered. Mobile is
proposed. Contrast ratios not programmatically measured in
this run; fullscreen/page-guide not exercised. Mechanical
pass only — not design acceptance.
Screenshots: `.prototype-workbench/reference-image-20261114/screenshots/`.
Review server: `http://127.0.0.1:64179/` (dashboard),
`http://127.0.0.1:64179/preview.html`, left running.

### Correction — 2026-11-14 (feedback repairs)

The "no page errors" claim above did not establish working
palette readouts: `public/build/workbench.css` lowered every
primitive to a winning `lab()` override, and browser-computed
values serialize as `lab()`, which the sRGB/OKLCH-only color
parser cannot read — every ramp/overview row showed
`Unavailable: Cannot read properties of null (reading 'space')`.
Also, the trial dialogs had only sizing rules (no field/action
chrome) and the catalog sidebar used Ukrainian section titles.
The skill defaults the style system and the generated CSS now
stay parser-compatible, readouts format the canonical token-model
value (computed values remain for swatches/consumption), both
native panels have full shell chrome, and developer headings/
navigation are English while specimens/Preview keep Ukrainian.
`src/` remains the edit target and `public/` the generated
snapshot. Post-fix checks: brand `#F2620F` etc. render in all
66 ramp stops; contrast shows measured ratios with honest
PASS/FAIL; modals styled at 1440/390 with focus returning to the
invoker; zero page errors. This supersedes the earlier
mechanical-pass assessment for those surfaces.
