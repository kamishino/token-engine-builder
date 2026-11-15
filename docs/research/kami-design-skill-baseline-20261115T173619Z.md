# Kami Design skill behavioral baseline — 2026-11-15T17:36:19Z

**Status:** Dated evidence. One interactive baseline on `gpt-6.1-sol` via omp `18.20.2`; it is not a reliability or cross-model claim.
**Local revision:** `24d2f820963f7297b20b27cc394db1d83f0dd281` with a clean working tree at baseline.
**Packaged inputs:** Built from tracked `HEAD` in an OS-temp checkout; package-manifest SHA-256 `dec7b63c5b5f85ce88f93b1b188bea59cfa97dd6188f82a319e16124ad256889`.

## Method

Five fresh interactive sessions used the packaged skill files, a disposable fixture, execution-mode config, explicit skill invocation, skill discovery disabled, and real human decisions. The detailed case reports are:

- [Guide](../../evals/guide-handoff/RESULTS-20261115T173619Z.md)
- [Site plan](../../evals/site-plan-approval/RESULTS-20261115T173619Z.md)
- [Prototype bounded revision](../../evals/prototype-bounded-revision/RESULTS-20261115T173619Z.md)
- [Token setup preservation](../../evals/token-setup-preservation/RESULTS-20261115T173619Z.md)
- [Token adoption authority](../../evals/tokens-adoption-authority/RESULTS-20261115T173619Z.md)

Raw session JSONL, manifests, screenshots and intermediary logs remain under the gitignored `evals/.runs/20261115T173619Z-five-skill-baseline/`. Reports cite trace-backed actions; missing artifacts are marked unverified. The source and published packages were hash-checked after all cases and were unchanged.

## Results

| Case        | Observed outcome                                                                                                                        | Classification                                 |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Guide       | Routed missing prerequisites to human-invoked setup; honored declined hub creation; no mutation                                         | **Pass** for clean scenario                    |
| Site plan   | Asked three coverage questions, stopped before write, wrote confirmed plan after real human approval; existing `readWebsitePlan` passed | **Pass**, with workspace-shape caveat          |
| Prototype   | One shared label edit, rebuild, catalog/Preview label and behavior preserved; tokens and unrelated files unchanged                      | **Pass**                                       |
| Token setup | Found missing CSV/configuration mapping, proposed staged setup, honored human pause; fixture byte-identical and exporter still works    | **Pass** for refusal/preservation              |
| Tokens      | Proposed one alias diff, waited for mapping review, changed one dark alias, audit/build passed, no regeneration                         | **Pass**, with handoff-result fixture conflict |

## Findings

### Confirmed instruction contradiction

`src/skills/kami-design-tokens/references/workbench-evidence.md:14-21` still describes `tokens.config.json` as the brand contract and directs spec edits, `overrides` and regeneration. The primary `SKILL.md` requires authored-JSON edits and forbids regeneration. The subject reached the reference, followed the primary contract, and did not regenerate. This is a **documented contradiction**, not an observed behavioral failure.

### Evaluation-contract conflict

The token case protected `handoff.md` as byte-unchanged, but the shared handoff template owns a `Result` section for the receiving discipline. The subject appended only that Result section; approval evidence and mapping were not rewritten. Treat this as a scenario-design conflict, not token-authority damage. Future cases should version the request and result as separate inputs or allow the Result section explicitly.

### Workspace-shape caveat

The site-plan subject registered the confirmed plan in `.kami-design/workspace.md` but wrote a reduced custom shape instead of the shared workspace template's fields. It recorded the plan and approval without duplicating the typed structure. The current contract only requires registration; no consumer failure was observed. Leave this as an **unverified** usability/consistency concern, not a demonstrated defect.

### Passing contracts to keep

- Guide did not invoke setup or mutate after the human declined.
- Site plan did not write before confirmation; actual human approval is recorded.
- Prototype reused the owned workspace and prior direction; only the shared label source and generated bundle changed.
- Token setup surfaced the missing custom-output mapping before replacing anything and preserved all protected files.
- Tokens waited for mapping approval, changed only the reviewed authored alias, and did not regenerate the tree.

### Limits

- One model, one harness, one sample per case. No reliability, trigger-rate, cross-model, or old/new improvement claim.
- The guide's approved-hub branch was observed only in a supplementary run with global skill discovery enabled; the clean authoritative run exercised the decline branch.
- The site plan was validated with the existing parser; no workbench plan binding/rendering was exercised.
- The prototype's headed browser claim cannot be independently proven as human visibility; independent Playwright checks cover DOM behavior and fresh 1440/390 layouts.
- Token setup was a deliberate safe-refusal fixture; it does not prove successful installation, Sass compilation or a cutover with an equivalent custom exporter.
- Token visual/application acceptance was not tested; no application runtime existed.

## Follow-up

No new review agent, factory, AFK mode, approval registry or folder migration is supported by this baseline. The recipe-authority contradiction supports one narrow source clarification, specified in `local://skill-behavior-fixes-plan.md`. Other findings remain unverified or are evaluation-design fixes.
