# Kami Design documentation research

**Status:** Dated evidence — read as observations from the inspection date, not as current behavior authority.
**Access date:** 2026-11-15.
**Local revision inspected:** `79f76d2962e517b259379c89554a473ba8279053`.
**Upstream revisions pinned:** [`mattpocock/skills@5863806dd4e15c63174bee4e7515a4256792ecfa`](https://github.com/mattpocock/skills/tree/5863806dd4e15c63174bee4e7515a4256792ecfa/docs) (2026-11-12) and [`mattpocock/dictionary-of-ai-coding@8a56b8ae80dd184f83a958e898516bff52653633`](https://github.com/mattpocock/dictionary-of-ai-coding/tree/8a56b8ae80dd184f83a958e898516bff52653633) (2026-11-12). The Agent Skills specification was read at <https://agentskills.io/specification>.

## Scope and method

This study answers one narrow question: **what human-facing documentation can this repository add, using Matt Pocock's skill manuals as a reference, without confusing user guidance with agent instructions or dated architecture research?**

I listed the upstream `docs/` tree at the pinned revision, then read representative pages in full:

- [`engineering/grill-with-docs.md`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/engineering/grill-with-docs.md) — composition and prerequisite setup.
- [`engineering/setup-matt-pocock-skills.md`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/engineering/setup-matt-pocock-skills.md) — a run-once setup skill.
- [`engineering/code-review.md`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/engineering/code-review.md) — multi-route review and known limitations.
- [`productivity/teach.md`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/productivity/teach.md) — a standalone, stateful productivity skill.

I also read the local `README.md`, `docs/README.md`, `GLOSSARY.md`, existing skill contracts, and the two existing upstream-related research documents listed under **Existing local coverage**. Upstream pages supply documentation techniques; they do not prescribe this repository's token architecture, folder layout, review policy, or deterministic tooling.

**Limits:** this is static documentation and source inspection. It does not execute any skill, measure reader comprehension, or prove that users follow the documented paths. Claims below marked as interpretation are explicitly distinguished from observed source structure.

## Upstream documentation observations

### The docs layer is a post-install manual set

At the pinned revision, `docs/` contains 29 Markdown files in three folders:

| Folder               | Count | Role observed                                           |
| -------------------- | ----: | ------------------------------------------------------- |
| `docs/engineering/`  |    21 | One manual per engineering skill                        |
| `docs/productivity/` |     7 | One manual per productivity skill                       |
| `docs/agents/`       |     1 | Repository configuration reference (`triage-labels.md`) |

There is no `docs/README.md` at that revision. There is also no root README link into the docs tree. The repository README owns installation and a one-line inventory; the docs pages assume installation and explain a skill's use. The published site adds rendered title/slug metadata, but the repository page begins at `## What it does` with no H1. See the [docs directory listing](https://github.com/mattpocock/skills/tree/5863806dd4e15c63174bee4e7515a4256792ecfa/docs) and the pinned manuals.

`docs/agents/triage-labels.md` is a different genre: a small, agent-facing configuration mapping. It is not a human skill manual and should not be used as the template for this repository's user pages.

### The repeated human-manual anatomy

The four sampled manuals share this observable structure:

1. **What it does** — a compact description of the operation, artifact, and one load-bearing idea.
2. **When to reach for it** — invocation mode, followed by a routing table for neighbouring alternatives.
3. **Prerequisites** — present only when the skill writes files, depends on another skill, or requires setup.
4. **Concept-specific explanations** — named for the skill's own idea, not a generic “How it works.”
5. **Common questions** — user-facing complaints, including known bugs, collisions, and workarounds.
6. **It's working if** — observable signals, never test names or invented metrics.
7. **Where it fits** — a short flow or neighbour list, linking the router rather than redrawing the whole graph.

This is an editorial pattern, not an Agent Skills requirement. The [Agent Skills specification](https://agentskills.io/specification) requires `SKILL.md`, permits optional files/directories, and imposes no Markdown body schema.

### What makes the pages useful

- **They distinguish invocation from workflow.** A manual states whether the human types the skill name or the agent may reach for it, then explains when that entry is appropriate.
- **They own cross-page facts once.** Shared routing is delegated to a router page; setup pages own configuration files; individual pages link instead of cloning.
- **They expose limitations.** The sampled pages include unresolved bugs, naming collisions, and workarounds. That improves trust, but only when the limitation is current and sourced. A local manual should not import an upstream bug that does not apply here.
- **They separate technical verification from human judgment.** The code-review manual treats findings as hypotheses requiring citation checks and does not claim that a review pass proves correctness. This aligns with this repository's distinction between smoke checks and agent evaluations.
- **They describe observable success, not scores.** “It's working if” lists signals a reader can inspect; it does not report an effectiveness percentage.

**Interpretation:** The transferable technique is a per-skill user manual with a stable, readable anatomy, explicit ownership boundaries, and honest limitations. The upstream category folders are a consequence of a 29-skill library; copying three folders for five skills would add navigation depth without information.

## Existing local coverage

| Surface                                            | What it already owns                                                                                        | Gap relevant to this request                                                                     |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `README.md`                                        | Skill inventory, invocation split, installation, command recipes, release process                           | No human-oriented per-skill manual layer; some current descriptions drift from packaged behavior |
| `docs/README.md`                                   | Trust classification and maintained/dated/archive index                                                     | No user-guide entry; no per-skill page layer                                                     |
| `GLOSSARY.md`                                      | Domain language, including three separate approval decisions, sandbox, revisions, evaluation vs smoke check | Not a user manual; should not be expanded with general AI vocabulary                             |
| `ARCHITECTURE.md`                                  | Module contracts, token tiers, build pipeline, verification layers                                          | Maintainer/architecture authority, not task-based user help                                      |
| `docs/diagrams/`                                   | Visual relationship and interaction summaries                                                               | Supplemental illustrations; can become stale relative to contracts                               |
| `docs/research/matt-pocock-skills-architecture.md` | Dated upstream repository-layout study with a current-state banner                                          | General architecture comparison, not a human manual layer                                        |
| `docs/research/design-tokens-pocock-alignment.md`  | Dated static rubric comparison of one old skill revision                                                    | An analyst-defined score, explicitly not effectiveness; not a documentation template             |
| `evals/README.md`                                  | Behavioral acceptance contract, evidence limits, frozen reports                                             | Does not supply user onboarding or task routing                                                  |

The new research fills the per-skill manual gap. It should link the existing studies as dated background and should not restate their comparisons or revive their old rubric numbers.

**Correction status:** this documentation pass updated the root README’s setup description, authored-token/recipe explanation, `.kami-design/` hub path, resource inventory and guide link. The remaining architecture and marketplace wording findings are recorded in the [structure audit](kami-design-skill-structure-audit.md).

## Proposed human documentation map

Six maintained pages under `docs/skills/`, one per invocation unit plus a family overview:

| Page                         | Owns                                                                                                        | Does not own                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `docs/skills/README.md`      | Family definition, member table, entry selection, composition, three approval boundaries, links to diagrams | Installation commands, CLI reference, detailed skill rules |
| `kami-design-guide.md`       | Optional routing, workspace reading, handoff shape, stop rule                                               | Project state, plans, tokens                               |
| `kami-design-site-plan.md`   | Structural plan, evidence labels, confirmation gate, revisions                                              | Visual style, implementation or token adoption             |
| `kami-design-prototype.md`   | Sandbox boundary, route selection, evidence labels, review-only exit, session trials                        | Application adoption, structural plan authoring            |
| `kami-design-token-setup.md` | Prerequisites inventory, reviewed installation/wiring, seed policy, verification, handoff                   | Token design decisions, package publishing                 |
| `kami-design-tokens.md`      | Authored JSON authority, review/apply/verify flow, audit meaning, Figma limits                              | Installing the project toolchain, page structure           |

The root README remains the inventory and installation owner. `docs/README.md` remains the trust/index owner. The user pages link both rather than duplicate them. This preserves the repository's existing separation between maintained guidance and dated evidence.

### What not to copy

- Do not mirror the three upstream folders for five skills. There is one family and one relevant invocation axis.
- Do not reproduce installation blocks or the full README inventory.
- Do not copy upstream complaints, issue reports, or bug status into local manuals.
- Do not enforce the upstream H2 skeleton on `SKILL.md`.
- Do not present examples as evaluations or “It's working if” as observed evidence.
- Do not use a slash command as if every harness supports it; describe it as harness-dependent convenience.

## Local discrepancies discovered while scoping

These are documentation findings, not authorization to change runtime behavior:

- At inspection time, `README.md` called `kami-design-token-setup` scriptless, although the published package carries `scripts/token-engine.mjs` and the setup workflow uses that bundled engine. Corrected in this documentation pass.
- At inspection time, `README.md` described the token system as derived from “one recorded spec”; current authored JSON is the live authority and `tokens.config.json` is an optional bootstrap proposal. Corrected in this pass.
- At inspection time, `README.md` named the project hub `design/`; current contracts use `.kami-design/`. Corrected in this pass.
- `README.md` can be read as implying that generation writes an existing tree; current generation only bootstraps a fresh destination and agents edit authored JSON afterward.
- `.claude/plugin.json` advertises Style Dictionary in the setup description while the setup contract forbids installing a second production compiler.
- The repository lacks a per-skill human manual layer. `docs/README.md` currently routes readers to README/ARCHITECTURE instead.

Only the user-facing explanations directly conflicting with the new manuals should be corrected in this documentation execution. Packaging metadata, architecture claims, and folder structure remain in the separate structure audit.

## Static walkthrough evidence

This is a documentation interpretability check, not an agent run. Each request was traced through the new manual and the owning contract.

| Request                                    | Manual path                                                                                                   | Owning contract                                                                     | Expected stop                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| “Which pages do we need?”                  | [Site plan](../skills/kami-design-site-plan.md) → derive/confirm                                              | `src/skills/kami-design-site-plan/SKILL.md` §1–5                                    | Human confirmation before the plan is written                |
| “Try this reference in a sandbox.”         | [Prototype](../skills/kami-design-prototype.md) → new workbench                                               | `src/skills/kami-design-prototype/SKILL.md` §§1–3, `references/build-and-tokens.md` | Confirmed direction, served sandbox; no application edit     |
| “Fix dark-mode contrast.”                  | [Tokens](../skills/kami-design-tokens.md) → improve                                                           | `src/skills/kami-design-tokens/SKILL.md` §§2–4                                      | Reviewed alias diff, audit/build; no palette regeneration    |
| “Tokens won’t compile; there’s no engine.” | [Tokens](../skills/kami-design-tokens.md) prerequisites → [Token setup](../skills/kami-design-token-setup.md) | `kami-design-tokens/SKILL.md` §1; `kami-design-token-setup/SKILL.md` §§2–4          | Human-invoked setup plan and verification; no silent install |
| “We’re back; what next?”                   | [Guide](../skills/kami-design-guide.md) → read/route                                                          | `src/skills/kami-design-guide/SKILL.md` §§1–3                                       | One scoped handoff, question, or no-work statement           |

The walkthrough confirms that the pages point to the correct decision owners and stop conditions. It does not prove that an agent follows those paths, that a human understands them, or that any build/evaluation passes.

## Sources

- [Matt Pocock skills docs tree](https://github.com/mattpocock/skills/tree/5863806dd4e15c63174bee4e7515a4256792ecfa/docs)
- [grill-with-docs manual](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/engineering/grill-with-docs.md)
- [setup-matt-pocock-skills manual](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/engineering/setup-matt-pocock-skills.md)
- [code-review manual](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/engineering/code-review.md)
- [teach manual](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/productivity/teach.md)
- [triage-labels configuration](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/docs/agents/triage-labels.md)
- [Agent Skills specification](https://agentskills.io/specification)
- [Dictionary of AI Coding](https://github.com/mattpocock/dictionary-of-ai-coding/tree/8a56b8ae80dd184f83a958e898516bff52653633)
- Local: `README.md`, `docs/README.md`, `GLOSSARY.md`, `ARCHITECTURE.md`, `evals/README.md`, `src/skills/*/SKILL.md`.

## Related maintainer research

- [Work Patterns Checklist](kami-design-work-patterns-checklist.md)
- [Skill Structure Audit](kami-design-skill-structure-audit.md)
