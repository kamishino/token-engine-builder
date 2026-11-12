# Evaluation: Context-First Simplification of `design-tokens`

**Date:** 2026-11-12 · **Baseline:** pre-revision `SKILL.md` (1752 words) · **Revised:** 674 words (body 630)

Paired agent runs: 4 realistic tasks × {revised, old}. Mechanical grading against `test/fixtures/design-tokens-skill-evals.json` expectations; ordering judged from reported command sequence and file evidence. Token telemetry was unavailable in this runtime (recorded as null, not estimated).

## Results

| Case | Revised | Old | Discriminating assertions |
|---|---|---|---|
| 1. Create from brand brief | **5/5** | 4/5 | Old dropped the guide marker from `DESIGN.md` via the unscoped visualizer `build` (no `--spec`). |
| 2. Improve without rebranding | **7/7** | 5/7 | Old failed preview scope (`:host, :root` → `:root`) and lost the guide marker. Revised passed both. |
| 3. Review only | 1/1 | 1/1 | Both left the project byte-identical. |
| 4. Conflicting canonical sources | 2/2 | 2/2 | Both paused and asked which wins; no generation. |

## Observed ordering (from actor reports)

- **Revised:** inspect → read-only `route` → context/route brief stated → mutation. Create and improve runs both recorded the brief before the first generating command; the improve run explicitly rejected the engine's background-swap remedy as a project-fit violation.
- **Old:** inspect + brief occurred too (evidence brief before Step 2), but the Step 5 visualizer recipe then undid the compiled result. The old improve actor even self-reported the defect and left it in place “to reflect the issued instructions.”

## What changed

- Main instructions: 1752 → 674 words; four context-first steps; conditional references.
- `references/engine-and-build.md`: preview recipe now passes `--spec` and the resolved selector; `--force` requires named outputs and reproducibility; seed-audit and staged-extraction corrections.
- `references/contrast.md`: false ΔL guarantees removed.
- `references/discovery-and-evidence.md`: preserve-and-repair default replaces replace-the-color-layer.
- `references/diagnose-and-report.md`: review terminates; missing spec with existing styles is not greenfield.
- `references/token-system.md`: spec overrides, never hand-edited aliases.
- Linter: removed only the design-tokens wording anchors + their pinned test.

## Limits

- One run per configuration: this shows the revised recipe avoids the observed failures; it does not estimate reliability across models or runs.
- Ordering rests on actor-reported sequences and output evidence, not instrumented tool logs.
- Holistic visual judgment, browser acceptance, and token cost were not measured; both create/improve actors honestly reported previews as unopened.
- Review/authority cases were already handled correctly by the old skill in these fixtures; no improvement claimed there.

## Verdict

The simplification succeeded on its acceptance criteria: smaller instruction body, no capability loss, and the two preview/metadata failures that reproduced under the old recipe did not reproduce under the revised one. Effectiveness beyond this fixture set requires repeated runs before it can be claimed.
