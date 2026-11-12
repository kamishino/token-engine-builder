# Evaluation: Context-First Simplification of `design-tokens`

> Historical evidence (archived 2026-11-12): observations and results from this document's original date — not present-tense guidance for the current implementation. See the [documentation index](../../README.md) and [ARCHITECTURE.md](../../../ARCHITECTURE.md) for current context.

**Date:** 2026-11-12 · **Baseline:** pre-revision `SKILL.md` (1752 words) · **Revised:** 674 words (body 630)

> Current evidence and rejected recommendations: [simplification evidence](../../research/design-tokens-simplification-evidence.md). Its [pre-simplification audit](2026-11-12-design-tokens-skill-audit.md) remains historical.

Paired agent runs: 4 realistic tasks × {revised, old}. The fixture `test/fixtures/design-tokens-skill-evals.json` defines 4/5/3/3 expectations, but the scores below are **historical ad-hoc mechanical subsets** (`benchmark.json` in the run workspace), not those fixture counts or independent proof of skill effectiveness. Ordering was self-reported in this document; accessible run histories corroborate individual tool sequences but were not an original grading step. Token telemetry was unavailable in this runtime (recorded as null, not estimated).

## Results

| Case | Revised | Old | Ad-hoc checks actually performed |
|---|---|---|---|
| 1. Create from brand brief | **5/5** | 4/5 | Valid spec binding; fresh stamp; visualizer exists; guide marker present; three palette hues correct (hue-only, not chroma/lightness equality). |
| 2. Improve without rebranding | **7/7** | 5/7 | Company alias still contained its semantic reference (not byte preservation); hint uses secondary semantic token; import target emitted; `:host, :root` scope; guide marker; fresh stamp; spec override no longer white. |
| 3. Review only | 1/1 | 1/1 | Project tree byte-identical. |
| 4. Conflicting canonical sources | 2/2 | 2/2 | Project tree byte-identical; no generated token directory. |

Review/authority actor wrappers supplied the expected no-mutation result and, for authority, the expected canonical-choice question. Those runs demonstrate that the actors followed their task wrappers; they are not independent evidence of skill effectiveness.

## What the observations support

- The two preview/metadata failures that reproduced under the old recipe (selector replacement and guide loss) did not reproduce in this single revised run.
- Both versions inspected context before mutation and preserved the tree in review/authority cases in this fixture set.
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

The revised instructions reduced the main workflow and avoided the two observed preview/metadata failures in this single bounded run. Whether this generalizes across models, prompts, and repeated executions remains unmeasured and requires repeated evaluation.
