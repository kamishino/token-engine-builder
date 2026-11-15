# Patterns of Work checklist for Kami Design

**Status:** Dated maintainer research — an evidence-backed discussion checklist, not a quality score, certification, or CI gate.
**Access date:** 2026-11-15.
**Dictionary revision:** [`mattpocock/dictionary-of-ai-coding@8a56b8ae80dd184f83a958e898516bff52653633`](https://github.com/mattpocock/dictionary-of-ai-coding/tree/8a56b8ae80dd184f83a958e898516bff52653633).
**Local revision inspected:** `79f76d2962e517b259379c89554a473ba8279053`.

## How to use this document

Section 7 of the dictionary is a vocabulary of **work patterns**, not a skill-quality rubric. A pattern can be legitimately inapplicable to a skill. The checklist asks maintainers to inspect whether the documented intent, the implemented checks, and existing behavioral evidence agree.

Each item carries a Markdown checkbox. An unchecked box is a question to investigate, not proof of a defect. Record findings with one of these labels:

- **Documented** — an inspected instruction or implementation states the behavior; cite the file and section.
- **Observed** — an existing report records the behavior; cite the report, date, revision, and scope.
- **Unverified** — the behavior was not exercised, evidence was not found, or the report does not cover the claim.

Do not turn these labels into scores. Do not equate a written gate with a gate that an agent actually honored. Do not treat a smoke pass as human acceptance or agent judgment.

## The 13 patterns: definitions and review questions

### 1. Human-in-the-loop

**Definition:** Humans participate during a working session, reviewing, redirecting, and collaborating in real time; the pattern is not merely gating isolated actions. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Human-in-the-loop.md))

- [ ] Identify every instruction that mutates project artifacts and name the human gate and wait that precedes it.
- Evidence needed: source SKILL.md section numbers, the artifact each gate protects, and an observed run if gate compliance is claimed.

### 2. AFK

**Definition:** The user starts a session and walks away; multiple sessions can run in parallel. It usually requires an appropriate sandbox/permission mode and does not remove the need for eventual human review. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/AFK.md))

- [ ] State whether the skill is designed for AFK use. Separate invocation permission from suitability for unattended work.
- Evidence needed: documented prerequisites, sandbox assumptions, and a recorded AFK run. No such run is required to conclude that a skill is interactive-only.

### 3. Automated check

**Definition:** Deterministic verification in the environment — tests, type checks, lints, build, hooks — with pass/fail and no judgment. A green check proves only what it asserts. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Automated%20check.md))

- [ ] List each deterministic command the skill requires, its working directory, and its pass condition.
- [ ] Confirm the agent is instructed to run it rather than claim success.
- Evidence needed: command definitions and an actual run where the behavior is claimed.

### 4. Automated review

**Definition:** An agent reviews another agent's work, often with a different model or system prompt. The output is non-deterministic judgment, not a deterministic check. Separation from the authoring context is what makes it meaningful. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Automated%20review.md))

- [ ] Identify any reviewer that is separate from the authoring context; do not count a same-session “review-only” route as automated review.
- Evidence needed: reviewer prompt/harness, artifact reviewed, and a recorded report. Absence is a valid finding.

### 5. Human review

**Definition:** The user reads the artifact, diff, or changed files and forms a judgment. Reading the agent's description does not count; review is cheaper earlier, before a large finished branch. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Human%20review.md))

- [ ] Name the artifact the human must inspect and where acceptance or rejection is recorded.
- [ ] Keep a build/audit pass separate from human acceptance.
- Evidence needed: a review surface and a recorded decision. A checklist written by the agent is not a human review receipt.

### 6. Vibe coding

**Definition:** Accepting agent-produced code without human review, where the diff is opaque and behavior is the test. It is reasonable only when failure cost is low; it names the review stance, not code quality. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Vibe%20coding.md))

- [ ] Identify the skill's intended review stance. Do not label an artifact “vibe-coded” merely because it is a prototype.
- Evidence needed: documented scope, review gate, and whether the output can reach production without a separate decision.

### 7. Design concept

**Definition:** The shared user–agent understanding of what is being built, separate from any asset. Assets can capture parts of it, but none is the concept itself. Grilling is the deliberate way to develop it. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Design%20concept.md))

- [ ] Name where shared understanding is surfaced before a durable artifact is written.
- Evidence needed: the question/confirmation step and the artifact that follows it. A polished brief alone does not prove shared understanding.

### 8. Grilling

**Definition:** The agent interviews the user Socratically, one decision at a time, proposing a recommended answer; no handoff artifact is written until the concept stabilizes. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Grilling.md))

- [ ] Find the interview step, its recommendation format, and its stop condition.
- [ ] Check whether the implementation explains any batching of independent questions; compare the goal, not only the wording.
- Evidence needed: a recorded interview or the exact instruction. Batched independent questions are not automatically a violation.

### 9. Prototyping

**Definition:** The agent builds a quick, rough artifact when conversation is too low-fidelity, and the human reacts and iterates. The artifact can be production quality where evaluation needs it. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Prototyping.md))

- [ ] Locate the artifact, the reaction/iteration loop, and the boundary between exploration and production.
- Evidence needed: a served artifact and a recorded reaction. A build alone proves neither usefulness nor acceptance.

### 10. DX

**Definition:** Developer experience — how easily the codebase and toolchain let humans do good work: fast feedback, clear errors, useful docs, first-try setup. Humans are stateful and can accumulate workarounds. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/DX.md))

- [ ] Check whether a new human can find the entry point, prerequisites, expected artifact, and failure recovery without tribal knowledge.
- Evidence needed: a documented or observed walkthrough. Documentation alone does not prove first-try setup.

### 11. AX

**Definition:** Agent experience — how well the environment supports an agent: deterministic checks, navigable architecture, and free context. Failures must be available as text tool results; good DX does not guarantee good AX. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/AX.md))

- [ ] Inspect always-loaded descriptions, progressive disclosure, actionable errors, and whether checks return text the agent can self-correct from.
- Evidence needed: source files and a recorded failure/self-correction path. Trigger rate, context cost, and instruction-following remain unverified without a harness run.

### 12. Software factory

**Definition:** A system where triggers — an issue, schedule, CI failure, or another session — start agent sessions, moving work toward AFK and reserving human time for remaining decisions. One cron loop counts. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Software%20factory.md))

- [ ] Find any configured agent-session trigger. Do not call CI checks a factory if they only run deterministic checks.
- Evidence needed: workflow/config evidence and a recorded triggered session. This repository has no such trigger in the inspected workflows; that is not a defect for an interactive skill family.

### 13. Dark factory

**Definition:** A codebase or area where a factory writes code and no human reads it; checks and automated review are the only gates. AFK plus human PR review is not a dark factory. ([source](https://github.com/mattpocock/dictionary-of-ai-coding/blob/8a56b8ae80dd184f83a958e898516bff52653633/dictionary/Dark%20factory.md))

- [ ] Verify whether released skill content can merge without human reading.
- Evidence needed: merge policy and review records. Do not infer from the presence of CI or generated files alone.

## Applicability matrix

Legend: **A** = Applicable, **C** = Conditional, **N** = Not applicable.

| Pattern           | Guide                                                  | Site plan                                              | Prototype                                                                     | Token setup                                      | Tokens                                                                 |
| ----------------- | ------------------------------------------------------ | ------------------------------------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------- |
| Human-in-the-loop | C — routing normally; hub creation only after approval | A — structural confirmation before write               | A — direction confirmation before full build                                  | A — plan Gate before install                     | A — scoped diff review before apply                                    |
| AFK               | N — interactive entry, no background work              | N — interview requires answers                         | C — assembly may follow a confirmed direction, but reaction stays human       | N — hand-invoked install decision                | C — apply/build can follow approval, but is not documented as AFK-safe |
| Automated check   | N — no artifact produced                               | N — no deterministic plan verifier is required         | C — build/serve/HTTP checks; visual judgment is not deterministic             | A — audit, build, Sass, lint/format              | A — audit, dry-run, build                                              |
| Automated review  | N — no separate reviewer                               | N — no separate reviewer                               | N — review-only is same-agent inspection                                      | N — no separate reviewer                         | N — no separate reviewer                                               |
| Human review      | C — handoff to the owning skill, no artifact           | A — confirmed plan                                     | A — preview and design reaction                                               | A — installation plan and verification report    | A — token diff and measured result                                     |
| Vibe coding       | N — no generated artifact                              | N — no build                                           | C — exploratory sandbox may defer review, but production adoption is separate | N — configuration is reviewed                    | N — authored changes are reviewed                                      |
| Design concept    | C — helps route, does not develop the concept          | A — goals, journeys, coverage                          | A — visual direction and reference evidence                                   | N — tooling setup                                | A — brand/palette intent before scoped changes                         |
| Grilling          | C — asks only when evidence is insufficient            | A — batched independent questions with recommendations | A — direction confirmation                                                    | C — confirms detected slots and proposed cutover | A — asks only unresolved design choices                                |
| Prototyping       | N — no artifact                                        | C — representative style-trial subset, then hands off  | A — whole sandbox workflow                                                    | N — no design artifact                           | N — no visual artifact                                                 |
| DX                | A — entry discoverability                              | A — readable plan artifact                             | A — served dashboard/preview                                                  | A — setup, errors, verification                  | A — authored surfaces and commands                                     |
| AX                | A — concise routing and references                     | A — plan template and evidence labels                  | A — toolchain errors, progressive references                                  | A — text verification and handoff                | A — dry-run, text audit, reference gating                              |
| Software factory  | N — no trigger                                         | N — no trigger                                         | N — no trigger                                                                | N — no trigger                                   | N — no trigger                                                         |
| Dark factory      | N — human entry/review intended                        | N — confirmation required                              | N — style acceptance intended                                                 | N — human Gate intended                          | N — adoption/review intended                                           |

## Current evidence baseline

| Skill                     | HITL / decision gate                                                           | Deterministic checks present                                   | Separate automated review         | Human review evidence                                              | Evaluation case         |
| ------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------ | ----------------------- |
| `kami-design-guide`       | Stops after routing; never mutates project state                               | None                                                           | None found                        | None found                                                         | None                    |
| `kami-design-site-plan`   | Confirms structure before writing (`SKILL.md` §4–5)                            | None                                                           | None found                        | Plan confirmation record can exist in the artifact                 | None                    |
| `kami-design-prototype`   | Waits for direction before full build (`SKILL.md` §2)                          | Build, serve, HTTP readiness, browser exercise (`SKILL.md` §4) | No; review-only is the same agent | Existing reference-image report/scenario, frozen                   | `evals/reference-image` |
| `kami-design-token-setup` | Gate before installation (`SKILL.md` §2) and review of the verification report | Engine audit/build, Sass compile, lint/format (`SKILL.md` §4)  | None found                        | Human installation decision; no maintained receipt found           | None                    |
| `kami-design-tokens`      | Waits for scoped diff review before edits (`SKILL.md` §2)                      | `audit --dry-run`, `audit`, project `tokens:build`             | None found                        | Reviewed diff is the intended surface; no maintained receipt found | None                    |

### Baseline update (2026-11-15)

[Five-skill baseline](kami-design-skill-baseline-20261115T173619Z.md) provides trace-backed observations for all five skills on `gpt-6.1-sol`/omp `18.20.2`. It confirms the documented gates and bounded-revision route in these cases, and records one source contradiction in the token workbench-evidence reference. It does not establish reliability, trigger quality or cross-model behavior.

### What the static inspection can establish

- All five skills document an interactive or human-invoked entry; none is documented as an autonomous factory.
- Deterministic checks exist for packaging, skill contracts, and token engine behavior. They do not verify gate ordering, agent judgment, design acceptance, or whether the agent actually reads the diff.
- The 2026-11-15 baseline adds five trace-backed cases; `evals/reference-image` remains a multi-section historical receipt, and each new report covers only its recorded run.
- The checklist itself is an instruction, not evidence that a human or agent performed the review.

## Evidence gaps and candidate improvements for discussion

These are questions and candidates, not approved changes:

1. **Gate compliance evidence** — The historical prototype report describes a pause but lacks a trace; the 2026-11-15 five-skill baseline now records trace-backed gate cases, still on one model/harness sample. Candidate: compare across models/harnesses and include a deliberately silent follow-up. [HITL, Human review]
2. **Human review receipt** — Plans and token diffs have intended review surfaces but no maintained acceptance record. Candidate: define the minimal durable receipt that is useful without turning every interaction into a workflow. [Human review, Design concept]
3. **Review-only independence** — Prototype review-only is not automated review. Candidate: decide whether an independent reviewer is desired, rather than relabeling self-review. [Automated review]
4. **AFK suitability** — None of the skills documents sandbox/permission prerequisites for unattended use. Candidate: either declare them interactive-only or add a scoped AFK contract with explicit review at the end. [AFK, Software factory, Dark factory]
5. **Evaluation coverage** — Every skill now has one baseline case, but there is one model/harness sample and no repeated or cross-model comparison. Candidate: repeat cases only where a decision remains uncertain; do not build a factory. [Prototyping, HITL, AX]
6. **Trigger/context metrics** — Description trigger quality and context cost are unmeasured. Candidate: inspect harness logs or run a controlled evaluation; do not claim AX quality from prose length. [AX, DX]
7. **Grilling granularity** — Site planning batches independent questions with a recommendation. Candidate: state the rationale explicitly so batching is not confused with skipping decisions. [Grilling, Design concept]

No score, alignment percentage, maturity level, or automatic enforcement is derived from this checklist.

## Related maintainer research

- [Documentation Research](kami-design-documentation-research.md)
- [Skill Structure Audit](kami-design-skill-structure-audit.md)
