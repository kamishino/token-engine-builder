# Design-tokens alignment with the Pocock skill concept — rubric evaluation

**Accessed:** 2026-11-12 for both upstream and local sources.

## Summary

Analyst rubric verdict **[INFERENCE]**: **~19% different / ~81% aligned** (13/16 points; 81.25% aligned, 18.75% different). This is a static instruction-contract comparison under an analyst-defined rubric — not an official Matt Pocock score, code/text similarity, probability of correct agent behavior, or measured effectiveness.

## Baseline and method

- Upstream snapshot: `mattpocock/skills` main at commit `5863806dd4e15c63174bee4e7515a4256792ecfa` (tree `dc6b596b851e6a987f86aeb934672d28cb767e5f`), read 2026-11-12. Linked upstream sources below use that revision; do not substitute `main`.
- Local revision at evaluation: `98e721f40187ff2dea55f867f7faa80a7e33dd36`.
- Local inputs evaluated (authored `src/skills/design-tokens/` only; generated bundles and the setup skill excluded):
  - `SKILL.md` — `5ae26399a82c35bb579250990028cb0687b9a33ae039bc8a45b37ea26f21aae9`
  - `agents/openai.yaml` — `5c2261694cc7b78d8c8dc310305a6a3980a69de0c7f14c89bc548c978351828b`
  - `references/discovery-and-evidence.md` — `6318cfd63dd90a566e033e0f3ba1ca5670bb4a9baace0e208d70a1d181004e3d`
  - `references/palette.md` — `34a9856b91768b4fc61541b7a2cc4c162e0f643122da1e74400d9e040a807821`
  - `references/token-system.md` — `9a301c3fff1195a7804a1de1c04f6e52e1094ba40491a497dd5e7282109f5a52`
  - `references/engine-and-build.md` — `b0a2dffea041bf98f6bb010749ae21036111f0128900976598a152a7f272d104`
  - `references/contrast.md` — `dfbfad4487636175ae55da794b57b4d33164f70db5022435d8141f5bdaa05725`
  - `references/diagnose-and-report.md` — `7567c523558cdf7bb195714707191aca62953c7d2f386704a8cc2eaa29f2b1c0`
- Rubric: eight equally weighted criteria; each scored 2 (aligned), 1 (partial), 0 (divergent), or N/A with a reason. No row was excluded. Points above earn 13/16; one point changes the headline by 6.25 percentage points.
- Static comparison only: text evidence shows what the skill instructs, not what an agent does. The archived simplification evaluation's own caveats (single run per configuration, ad-hoc mechanical subsets) remain unchanged and were not reused as runtime proof.

## Evidence matrix

| ID  | Criterion                               | Score | Upstream principle                                                                                        | Local evidence / judgment                                                                                                                                                                                                                                                                                                                                   |
| --- | --------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | Invocation and discovery                | 2     | Model-invoked skills keep agent discoverability; user-invoked ones cost human cognitive load (mechanics). | Trigger-style description; description carried on both hosts incl. `allow_implicit_invocation: true`; skill depends on autonomous reach, which the user wants.                                                                                                                                                                                              |
| C2  | Facts and decision ownership            | 1     | Grilling: facts are the agent's job, consequential decisions are the human's (scoped).                    | Strong scan-before-interview, `"<path>: <fact>"`, conflict pause, explicit autonomy limits in `SKILL.md:23–35`. Partial because `discovery-and-envidence.md:65–69` calls route "authoritative" and says transitions are "executed automatically," conflicting with SKILL.md's "recommendations as evidence, not authorization" and brief-before-write gate. |
| C3  | Focus and branch closure                | 1     | README concept: skills preserve user control rather than owning the process.                              | Smallest-justified change, review-only termination, improve preservation. Partial because `diagnose-and-report.md:149` can be read as moving a genuine greenfield review into recording within the same request, while `:155` requires fix-now first.                                                                                                       |
| C4  | Information hierarchy                   | 2     | Inline what every branch needs; disclose branch-only material.                                            | Four compact Steps; each reference gated by its step/branch condition; palette only "when palette creation/adjustment is involved." File-level rather than sentence-level disclosure is acceptable for a bounded domain.                                                                                                                                    |
| C5  | Step operability                        | 2     | Checkable, sufficiently exhaustive done conditions.                                                       | Each step in `SKILL.md` ends with a concrete **Done when**; final checklist covers brief order, measured audit/no bypass, and scope honesty.                                                                                                                                                                                                                |
| C6  | Wording economy / one source of meaning | 1     | Leading words, positive phrasing, and single-source pruning.                                              | Core vocabulary is consistent; local defects are specific, not pervasive: palette global guardrail 0.45–0.65 vs light-cluster 0.65-floor selection; route wording repeats authority inconsistently; no reliable line-by-line no-op audit was attempted.                                                                                                     |
| C7  | Depth and tool leverage                 | 2     | Deep interfaces hide behavior behind a small seam.                                                        | Spec is the contract, token tree implements it, compiled CSS is the consumption interface; OKLCH/dual-audit/generation lives behind `token-engine`. Creative anchor work vs deterministic ramp expansion is a deliberate seam, not a mismatch.                                                                                                              |
| C8  | Verification and honest limits          | 2     | Observable checks and static trace rather than asserted completion (Wizard).                              | Actual audit and application inspection; preview path/selector preserved; explicit “Never invent acceptance”; states pair coverage does not certify whole app surface.                                                                                                                                                                                      |

## Intentional adaptations (not deductions)

- Deterministic OKLCH/gamut/contrast mathematics and a durable `tokens.config.json` spec serve a domain with measurable correctness requirements. This is a deep-seam adaptation, not evidence against the skill concept.
- Bundled CLI/templates and compiler-of-record integration are structural choices; upstream `wizard/template.sh` disproves any scriptlessness mandate.
- Conditional, tool-specific defaults and UI-profile/compiler flows answer domain execution requirements. They were excluded from scriptless/frontier-style penalties.
- The Setup skill and delivery pipelines are intentionally separate; their differences were not relabeled as design-tokens defects.

## Concrete gaps and limits

Only three actionable interpretation gaps affected scoring:

1. **Route `authoritative/automatic` wording vs evidence/authorization** (C2): a literal read can let engine state bypass the root brief. Highest-value clarification; no source fix is made in this study.
2. **Greenfield review handoff** (C3): `diagnose-and-report.md` needs a sharper boundary between report-only output and a separate user instruction before recording.
3. **Cluster lightness rule** (C6): clarify the 0.65 floor exception so it cannot read as violating the 0.45–0.65 guardrail.

What this study does **not** show: real-world task success, model-to-model variability, instruction-following rates, engine correctness, accessibility certification, monitoring, migration economics, generated output quality, latency or maintenance burden. Those require repeated, tool-native agent trials with predeclared fixtures and trace grading—not this static text comparison.

## Sources

### Upstream (immutable revision `5863806dd4e15c63174bee4e7515a4256792ecfa`)

- [Skills For Real Engineers README](https://raw.githubusercontent.com/mattpocock/skills/5863806dd4e15c63174bee4e7515a4256792ecfa/README.md)
- [writing-for-agents SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/productivity/writing-for-agents/SKILL.md)
- [SKILL-MECHANICS.md](https://raw.githubusercontent.com/mattpocock/skills/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/productivity/writing-for-agents/SKILL-MECHANICS.md)
- [Grilling SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/productivity/grilling/SKILL.md)
- [Codebase-design SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/codebase-design/SKILL.md)
- [Wizard SKILL.md/template.sh counterexample](https://raw.githubusercontent.com/mattpocock/skills/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/wizard/SKILL.md)

### Local evaluated sources

- [`src/skills/design-tokens/SKILL.md`](../../src/skills/design-tokens/SKILL.md)
- [`src/skills/design-tokens/agents/openai.yaml`](../../src/skills/design-tokens/agents/openai.yaml)
- [`src/skills/design-tokens/references/discovery-and-evidence.md`](../../src/skills/design-tokens/references/discovery-and-evidence.md)
- [`src/skills/design-tokens/references/palette.md`](../../src/skills/design-tokens/references/palette.md)
- [`src/skills/design-tokens/references/token-system.md`](../../src/skills/design-tokens/references/token-system.md)
- [`src/skills/design-tokens/references/engine-and-build.md`](../../src/skills/design-tokens/references/engine-and-build.md)
- [`src/skills/design-tokens/references/contrast.md`](../../src/skills/design-tokens/references/contrast.md)
- [`src/skills/design-tokens/references/diagnose-and-report.md`](../../src/skills/design-tokens/references/diagnose-and-report.md)
