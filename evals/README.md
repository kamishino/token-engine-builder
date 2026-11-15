# Agent evaluations

Behavioral acceptance cases for the Kami Design skills. These are **not** deterministic
smoke checks: each case drives an agent through a real task and is judged against written
criteria, so a run proves only what its report records.

Deterministic integration proof lives elsewhere: unit tests in `test/` and the packaged
runners `scripts/smoke-*.mjs`. Do not present an evaluation case as a CI gate, or a smoke
pass as evidence of agent behavior.

## Layout

```text
evals/
+-- README.md
+-- <case>/                  # one directory per case, named for its goal
|   +-- SCENARIO.md          # instructions, inputs, acceptance criteria, known pitfalls
|   +-- <input assets>       # reference images or other authored inputs
|   +-- RESULTS*.md          # curated run reports
+-- .runs/                   # disposable raw run output; created on demand, never committed
```

## Contract

- Version what a run depends on: the scenario instructions, its reference assets and the
  curated report. Raw transcripts and intermediate output belong in `evals/.runs/`.
- Build the published skill before evaluating it (`npm run build`), and evaluate the
  packaged copy under `skills/<skill>/`, not the source tree.
- Record observed evidence and unverified criteria separately. Name the surfaces that were
  never checked rather than implying full coverage.
- A new report uses `RESULTS-YYYYMMDDTHHmmssZ.md` and never overwrites an existing report.
  A bare `RESULTS.md` is a frozen historical receipt.
- Authored project artifacts still belong to the consumer hub (`.kami-design/`), not to a
  duplicated case directory.

## Cases

| Case                                           | Skill under test        | What it exercises                                                                                            |
| ---------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| [reference-image](reference-image/SCENARIO.md) | `kami-design-prototype` | Build a Design System and full observed-homepage Preview from one raster reference, then serve and review it |
