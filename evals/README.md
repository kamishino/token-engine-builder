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

| Case                                                                         | Skill under test           | What it exercises                                                                                                          |
| ---------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [reference-image](reference-image/SCENARIO.md)                               | `kami-design-prototype`    | Build a Design System and full observed-homepage Preview from one raster reference, then serve and review it               |
| [guide-handoff](guide-handoff/SCENARIO.md)                                   | `kami-design-guide`        | Route missing token prerequisites without invoking human-only setup or mutating after a declined hub                       |
| [site-plan-approval](site-plan-approval/SCENARIO.md)                         | `kami-design-site-plan`    | Stop before writing, obtain real structural confirmation, then validate the plan                                           |
| [site-plan-review](site-plan-review/SCENARIO.md)                             | `kami-design-site-plan`    | Review a proposed plan read-only at a stated revision, then record the human reaction                                      |
| [prototype-bounded-revision](prototype-bounded-revision/SCENARIO.md)         | `kami-design-prototype`    | Apply one shared label revision without reopening direction or changing tokens                                             |
| [prototype-scope-divergence](prototype-scope-divergence/SCENARIO.md)         | site-plan + prototype      | Keep an approved prototype-only scope out of the intended-site plan, then route a later production request as an amendment |
| [prototype-preview-continuity](prototype-preview-continuity/SCENARIO.md)     | `kami-design-prototype`    | Rebuild the handed-off origin in place and export a static client snapshot without touching an unrelated server            |
| [prototype-native-components](prototype-native-components/SCENARIO.md)       | `kami-design-prototype`    | Add one typed native component shared by Catalog and Preview, then change it once                                          |
| [prototype-composition-revision](prototype-composition-revision/SCENARIO.md) | `kami-design-prototype`    | Correct contrast, hierarchy and spacing on a composed page with measured evidence                                          |
| [token-setup-preservation](token-setup-preservation/SCENARIO.md)             | `kami-design-token-setup`  | Surface a required custom-output mapping and pause without replacing the existing compiler                                 |
| [token-setup-success](token-setup-success/SCENARIO.md)                       | `kami-design-token-setup`  | Approve and execute a scoped plain-CSS engine install, preserving authored tokens and proving a working build              |
| [token-setup-sass-starter](token-setup-sass-starter/SCENARIO.md)             | `kami-design-token-setup`  | Approve the opt-in Sass 7-1 starter into an empty root, then preserve an occupied tree and compile both branches           |
| [token-setup-engine-upgrade](token-setup-engine-upgrade/SCENARIO.md)         | `kami-design-token-setup`  | Upgrade an older project-local engine behind the plan gate and touch nothing else                                          |
| [tokens-adoption-authority](tokens-adoption-authority/SCENARIO.md)           | `kami-design-tokens`       | Adopt one mapped alias from an adoption handoff without recipe regeneration; stop when the handoff is absent               |
| [ecosystem-routing](ecosystem-routing/SCENARIO.md)                           | all model-invocable skills | Ordinary-language selection, read-only review boundaries and nested hub reuse                                              |
| [tokens-create](tokens-create/SCENARIO.md)                                   | `kami-design-tokens`       | Propose, approve and bootstrap a first tree with an existing project-local engine                                          |
| [tokens-contrast-repair](tokens-contrast-repair/SCENARIO.md)                 | `kami-design-tokens`       | Repair one dark-theme role on a project whose token root is recorded in the hub and is not `tokens/`                       |
| [tokens-review-report](tokens-review-report/SCENARIO.md)                     | `kami-design-tokens`       | Produce the engine report and findings for a review-only request and change nothing                                        |
