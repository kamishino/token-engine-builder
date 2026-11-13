# Prototype Workbench — skill review

## Scope and evidence

**Reviewed:** 2026-11-13. This is improvement feedback, not a skill rewrite or an agent-effectiveness benchmark.

The installed skill was copied independently from `C:/Users/toanh/.agents/skills/prototype-workbench` to the PT Tools project's `.agents/skills/prototype-workbench`. All 12 files initially matched by SHA-256. At completion, the installed skill, project copy and upstream `src/skills/prototype-workbench` still matched that manifest. No skill implementation was modified.

Reviewed the entry instructions, all seven references, both HTML starter assets, evaluation catalog and invocation metadata against the [authoring brief](../prototype-workbench-skill-brief.md). Source links below point to upstream files verified identical to the installed subject. Line numbers identify this reviewed snapshot.

For uncertain runtime effects, exercised **unmodified starter HTML** over localhost with a minimal two-specimen registry, shared variant IDs, real DOM render functions and a disposable copy of emitted PT Tools token CSS. This adapter is an asset-contract probe, not a new application or proof that a fresh agent successfully used the skill. Pinned CDN assets loaded normally. The main browser helper failed to launch; the review used the already-installed Playwright Chromium instead, without installing anything.

Evidence is retained in the separate PT Tools project at `.tools/prototype-workbench-review/`: `subject-manifest.json`, `registry.js`, `probe.mjs`, `results.json`, `mobile.mjs` and screenshots. The local project-scoped skill is unchanged. No application source, token compiler, global skill or upstream skill implementation was changed.

## Overall assessment

**The skill's architecture is sound, but its supplied starter assets do not yet reliably implement its own contracts.** The highest-value improvement is to align the executable templates with the metadata, review-decision and failure-handling rules—not to add more process or another framework.

The review reproduced selection reset, premature choice serialization, non-atomic import, missing-token success and mobile overflow. Several instruction/evaluation inconsistencies also make independent implementations harder than necessary. These are specific improvement targets, not evidence of a general agent success rate.

## Strengths

- **Clear styling ownership:** shell, isolated specimen and applied prototype have separate responsibilities, with resource-based verification rather than a blanket library ban. Keep this distinction.
- **Real component reuse:** the workbench is required to render actual shared source rather than approximate it with another markup implementation.
- **Useful persistence distinction:** browser export/import is draft transfer; agent-written project files are persistence. This avoids promising that a static browser page can secretly edit a repository.
- **Separate authorization gates:** acceptance, source promotion and Git operations are explicitly distinct. That is appropriate for iterative design.
- **Practical Atomic Design:** the reference treats levels as a contextual mental model, not a forced folder migration or waterfall.
- **Honest verification language:** the verification reference distinguishes real browser zoom from device scale factor, and measured behavior from build success. The same standard now needs to hold for the assets.

## Prioritized findings

Priority key: **P1** = fix before treating the starter as a reliable integration path; **P2** = important consistency/coverage improvement. Classification distinguishes observed runtime behavior from static contract evidence.

### 1. P1 — A draft records a choice before the human makes one

**Category:** reproduced defect — review-decision integrity.

**Sources:** [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), lines 157–158, 369–373, 487–488; [experiment reference](../../src/skills/prototype-workbench/references/experiments-and-promotion.md), line 41.

**Expected contract:** `chosenVariantId` remains null until an actual choice. The initial HTML even contains a null option.

**Observed:** `refreshControls()` replaces all options in `#decision-chosen` with variants. On initial load it contains only `compact` and `editorial`, with `compact` selected. Exporting a draft without touching the decision control produced:

```json
{
  "status": "draft",
  "chosenVariantId": "compact",
  "rationale": ""
}
```

**Impact:** the durable record can invent human preference, undermining the skill's central review/promotion distinction. A draft is not automatically promoted, but the recorded choice is already wrong.

**Recommendation:** preserve a selectable null option when refreshing alternatives. Restore a prior choice only when it is still valid for the current comparison; otherwise reset to null. Do not infer a choice from HTML's first-option behavior.

**Acceptance:** load → export without a decision → JSON contains `chosenVariantId: null`; choose either actual alternative → only that explicit choice is exported. Reopening a null-choice record keeps a usable null option.

### 2. P1 — User specimen selection is reset by initialization defaults

**Category:** reproduced defect — catalog navigation.

**Sources:** [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), `refreshControls` lines 367–381 and `applyDefaultConditions` lines 433–447; [registry contract](../../src/skills/prototype-workbench/references/workbench-and-prototype.md), lines 21–34.

**Observed:** with two valid specimens (`alpha`, `beta`) and `defaultSelection.specimenId = 'alpha'`, selecting `beta` immediately left `#specimen-select` at `alpha`. The documentation still showed alpha and the candidate iframe URL rendered alpha. `refreshControls()` calls `applyDefaultConditions()`, which writes the default specimen into the select again.

**Impact:** a correctly integrated multi-specimen catalog cannot reliably navigate beyond the initial default. Restoring an experiment for another specimen is affected by the same control path.

**Recommendation:** separate one-time initial selection from user navigation and record restoration. Initialize from defaults once; refresh supported controls for the specimen the caller actually selected. Update definition docs and preview routes together on both catalog and specimen-select navigation.

**Acceptance:** select beta through both navigation paths → selected ID, title, conditions and iframe routes all refer to beta. Defaults do not override later user choices.

### 3. P1 — Invalid imports mutate the UI before reporting rejection

**Category:** reproduced defect — validation/transaction ordering.

**Sources:** [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), `validateRecord` lines 494–516 and `applyRecord` lines 518–537; [workbench reference](../../src/skills/prototype-workbench/references/workbench-and-prototype.md), Session notes.

**Observed:** reopening a record with `observations: "invalid-string"` passed validation, changed the comparison candidate to `compact`, and changed the draft title. It then failed at `(rec.observations || []).join(...)`, reporting that the saved experiment could not be loaded. Rejection left a partially applied record rather than the previous valid UI.

Separately, importing `decision.status = 'accepted'`, `chosenVariantId = 'editorial'`, and an empty rationale was reported as “Draft imported and validated.” The reference explicitly requires human rationale for acceptance.

**Impact:** a rejected import can corrupt the current comparison, while an accepted record can lack required decision evidence. This is a correctness problem; no script execution was observed or claimed.

**Recommendation:** validate and normalize the entire record before touching controls, draft fields or preview routes. Validate string fields, the array of observation strings, decision shape, IDs and positive finite dimensions. Require non-whitespace rationale for acceptance. Resolve the target selection first, then apply it in one operation; a rejected import must preserve the previous state.

**Acceptance:** malformed observations and empty accepted rationale produce named errors with unchanged control values, draft and frame routes. Valid records still round-trip.

### 4. P1 — Missing token metadata is treated as a successful preview

**Category:** reproduced defect — failure honesty.

**Sources:** [preview](../../src/skills/prototype-workbench/assets/specimen-preview.html), lines 110–124 and 127–135; [isolation reference](../../src/skills/prototype-workbench/references/isolation-and-tokens.md), explicit failure-state rule.

**Observed:** a supported theme with `tokenSource: ''` rendered `alpha / compact / default`, loaded no external stylesheet and left `#preview-error` hidden. The component was mounted successfully with no token resource at all.

**Impact:** a broken theme integration can appear valid, contrary to the stated token-driven contract. It is different from a stylesheet URL returning 404; the empty-source path never attempts a load.

**Recommendation:** reject a missing/empty tokenSource before mounting, or document and implement an explicit equivalent-token delivery mode if the project supports one. An absent asset must not become an implicit no-token mode. Also validate nested registry shapes before `.find`, `.some` and `.includes`, and surface unexpected initialization failures through the preview's error UI; those malformed-shape paths were statically reviewed, not runtime-tested here.

**Acceptance:** missing tokenSource → visible error and no mount; valid stylesheet → normal render; failed stylesheet request → explicit error. Malformed arrays do not yield an unexplained blank preview.

### 5. P1 — The comparison footprint does not adapt to a narrow viewport

**Category:** reproduced defect — responsive layout.

**Sources:** [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), layout rules lines 34–48 and `applyFit` lines 451–465; [verification reference](../../src/skills/prototype-workbench/references/verification.md), Geometry checks.

**Observed:** resizing the shell from 1440px to 390px retained a 528px preview wrapper and 37% display scale. The document overflow was **154px**; the comparison figure was also 528px wide. Returning to 1440px returned document overflow to zero. Screenshots were inspected, including the clipped narrow comparison.

**Cause to address:** `applyFit()` measures the same wrapper whose width it sets, while grid/figure minimum sizes can preserve its old footprint. This review did **not** establish that each Fit click compounds scale; avoid that incorrect explanation.

**Recommendation:** measure an independent available-width container, allow grid items/figures to shrink with `min-width: 0`, constrain the comparison viewport, and apply scaling only to the frame/footprint layer. Keep the immutable numeric iframe layout dimensions separate from display dimensions.

**Acceptance:** 1440 → 390 → 1440 host resize adapts comparison width and recovers desktop scale, with no document overflow and equal scale on both sides. Check repeated Fit separately; do not reload frame sources merely for resizing.

### 6. P2 — Published metadata and starter implementation disagree

**Category:** reproduced mismatch plus static contract ambiguity.

**Sources:** [workbench reference](../../src/skills/prototype-workbench/references/workbench-and-prototype.md), lines 29–34; [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), lines 351 and 433–447.

**Observed:** a definition following the documented `states: ['default', 'empty']` shape produced `States —` in the definition table. `renderDocs()` reads `def.stateIds`, although that name belongs to specimen metadata in the reference.

The reference also describes defaultSelection by pointing to the experiment record, whose conditions are nested. The implementation expects flat `fixtureId`, `stateId`, `themeId` and `viewport` on defaultSelection. Its exact accepted object shape needs an example; changing only the prose to “per the record” leaves the adapter author guessing.

**Recommendation:** retain one documented canonical shape and align asset consumers with it. Read Definition.states; separately keep Specimen.stateIds. Publish a complete defaultSelection object matching implementation, including when it applies. Avoid compatibility aliases that perpetuate two metadata conventions.

**Acceptance:** a registry written solely from the reference produces correct docs and initial controlled conditions, without undocumented field renaming.

### 7. P2 — Saved experiments cannot unambiguously identify their specimen

**Category:** static contract gap, with first-match runtime behavior observed.

**Sources:** [experiment reference](../../src/skills/prototype-workbench/references/experiments-and-promotion.md), schema example lines 13–38; [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), lines 491 and 499–500.

**Evidence:** shell exports add `_specimenId`, but the published record does not include it. Without it, import finds the first specimen supporting both variant IDs. With alpha and beta both using `compact`/`editorial`, reopening the documented-shape record selected alpha. The record itself contains no authoritative specimen field from which beta could be recovered; a title saying beta is not sufficient identity.

**Impact:** common local variant names are normal across a catalog. The same valid-looking JSON can resolve to a different specimen when registry ordering changes.

**Recommendation:** promote specimen identity into the documented durable record contract and validate it against the alternatives. Explicitly reject ambiguous legacy records rather than silently pick the first match. State the migration/version policy when changing the existing record format; do not silently re-save old data into a new schema.

**Acceptance:** two specimens may share variant names; saved records still reopen the exact specimen. An identity-less ambiguous record is visibly rejected, not guessed.

### 8. P2 — Loading Basecoat is not the same as using its component recipes

**Category:** reproduced measurements and static markup mismatch.

**Sources:** [shell](../../src/skills/prototype-workbench/assets/workbench-shell.html), markup lines 58–171; [workbench reference](../../src/skills/prototype-workbench/references/workbench-and-prototype.md), Workbench shell; [isolation reference](../../src/skills/prototype-workbench/references/isolation-and-tokens.md), library-owned cascade rule.

**Evidence:** the shell loaded its library successfully (`library-error` hidden) but the starter markup uses bare buttons/selects/inputs rather than the documented `.btn`, `.select`, `.input` and `.field` recipes. The inspected desktop screenshot remains largely undifferentiated text and unstyled controls. At a 390px viewport the Fit button measured 24px high and specimen select 23px high. Merely giving their separate labels a 44px height does not make every actual control meet the reference's interaction goals. Coarse-pointer behavior was not separately emulated here.

**Recommendation:** implement the selected library's semantic component recipes in the asset before adding local CSS overrides. Define clear title/panel/subsection roles and group labels with controls; use compact developer layouts and content-aware columns rather than a long sequence of ungrouped fields. Verify hit regions rather than enlarging glyphs.

**Acceptance:** the shipped starter visibly has the promised shell hierarchy and real library controls; keyboard focus and coarse-pointer control/label targets are checked on the actual page.

### 9. P2 — Evaluation and documentation should guide execution, not overpromise coverage

**Category:** static evaluation/maintainability feedback.

**Sources:** [eval catalog](../../src/skills/prototype-workbench/evals/evals.json), lines 8, 20–21, 32–34 and 47; [entry skill](../../src/skills/prototype-workbench/SKILL.md), lines 25/27, 22/28 and promotion step; [experiment reference](../../src/skills/prototype-workbench/references/experiments-and-promotion.md), line 51.

- All four cases describe supplied projects but attach no files. Empty file arrays are valid catalog syntax; they do not make the cases runnable without external fixtures. Keep the authored-only status explicit and supply one small real native integration before claiming execution coverage.
- Case 3 says “do NOT promote,” then asks for promotion “on the same explicit instruction.” Split the exercise into two actual user turns: record acceptance and verify unchanged canonical source, then issue separate scoped promotion authorization. This tests the intended gate rather than an ambiguous approximation.
- Cases do not currently provide reproduction inputs for the concrete asset failures above. Add focused tests for null decisions, multi-specimen navigation, invalid-import atomicity, missing tokens and mobile geometry before expanding framework coverage.
- Consolidate duplicated architecture rules: Framework neutrality/Implementation and Identity isolation/Three styling zones overlap directly. Give each rule one authoritative home, retain short step completion gates and branch-specific references. Do not remove the safety distinctions to make the file shorter.
- The optional Astro example honestly says it is documented-only. Preserve that label until an actual Astro consumer is exercised; similarly do not claim Storybook reuse from a vanilla fixture.

**Acceptance:** runnable case inputs are named, promotion is genuinely two-stage, the fixed template defects have direct checks, and the entry workflow remains easy to follow without repeated policy paragraphs.

## Recommended improvement order

1. Protect decision semantics and atomic record import: findings 1 and 3.
2. Fix navigation/default application and align metadata names: findings 2 and 6.
3. Reject absent token sources and contain initialization errors: finding 4.
4. Repair responsive comparison sizing and apply actual library component recipes: findings 5 and 8.
5. Make saved-record specimen identity explicit: finding 7.
6. Add small reproducible acceptance cases and streamline repeated instructions: finding 9.

A local fixture/compiler platform, authenticated editor backend, automated Git workflow or extra framework is unnecessary to address these findings.

## Verification and limitations

**Executed:** independent 12-file copy/hash comparison; source equality against upstream; live Chromium probes of metadata docs, specimen switching, draft export, accepted empty rationale, malformed saved-record application, identity-less replay, 1440/390/1440 sizing and missing tokenSource. Read `shell.png`, `mobile-comparison.png` and `missing-tokens.png` visually. The measured probe used desktop pointer defaults; the 390px host retained a 900px height.

**Not exercised:** fresh-agent effectiveness or trigger accuracy, full applied-project integration, token-change isolation, malformed registry-array runtime, CDN outage/retry, full keyboard/coarse-pointer audit, true browser 200% zoom, Storybook or Astro execution, source promotion. No quantitative overall skill score or pass-rate benchmark is claimed. A successful localhost probe does not imply all skill requirements passed.

No script execution through imported data was observed. No progressively compounding Fit-click shrink was established. Imported records were not treated as human acceptance of a real product design; inputs were review-only synthetic data.

## Project-scoped experiments

The local skill clone is at `C:/Users/toanh/Desktop/Projects/_Clients/pt-tools-web/.agents/skills/prototype-workbench`. It remains byte-identical to the global skill and upstream source. **No diagnostic patches were applied:** reproductions and source contradictions were sufficient for actionable feedback.

The small probe assets and recorded results are confined to PT Tools `.tools/prototype-workbench-review/`; PT Tools application code and canonical token assets were not modified. The review server was bound only to localhost and stopped after evidence collection. The only upstream changes for this task are this feedback report and its documentation-index link.
