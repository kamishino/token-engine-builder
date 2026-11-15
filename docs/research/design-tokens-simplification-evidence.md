# Design Tokens Simplification: Evidence Note

**Accessed:** 2026-11-12

> **Current state:** This note records the decisions and corrections that shaped the revised token workflow. Its [paired simplification evaluation](../archive/feedback/2026-11-12-design-tokens-simplification-evaluation.md) covered four cases but is bounded to one run per configuration and ad-hoc mechanical subsets; it does not establish reliability or general effectiveness. The [pre-simplification audit](../archive/feedback/2026-11-12-design-tokens-skill-audit.md) remains historical, and its rejected recommendations stay rejected. `tokens.config.json` is the recorded contract; current skill names, paths and routing live in [README](../../README.md) and each `SKILL.md`.

## User decisions

- Preserve design, audit, generation, and application-integration outcomes.
- Context detection first, then choose **create**, **improve**, or **review**.
- “AI slop” covers guidance bypass (generation before the context/route decision) and project-fit violations (unsupported departures from recorded identity or scope). Colors, gradients, and fonts are not inherently forbidden.
- Improvement preserves existing identity unless redesign is requested/agreed or a change is justified and agreed.
- Keep the deterministic engine; do not add runtime preflight protocols, blanket aesthetic bans, or extra skills.

## Operational meanings

- **Context**: evidence about existing identity, token authority, styling, runtime, compiler, and requested scope.
- **Create**: establish a missing token system from project/brand evidence; a missing `tokens.config.json` alone does not prove missing design.
- **Improve**: repair requested deficiencies while preserving unaffected identity and conventions.
- **Guidance bypass**: design mutations/generation before the context/route decision or a required unresolved decision.
- **Project-fit violation**: unsupported departure from recorded identity or requested scope.

## Source / pattern / action

| Source                                                                                                                                              | Observed pattern (not measured proof)                                                                                                           | Action for this skill                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [Matt Pocock grilling](https://raw.githubusercontent.com/mattpocock/skills/main/skills/productivity/grilling/SKILL.md)                              | Facts first; human decisions in rounds with recommendations; facts are the agent's job.                                                         | Discovery brief with evidence before palette or generation.                                  |
| [Matt Pocock codebase-design](https://raw.githubusercontent.com/mattpocock/skills/main/skills/engineering/codebase-design/SKILL.md)                 | Small effective interface; a module earns its keep if deleting it spreads complexity.                                                           | Short main workflow; keep deterministic engine behind it rather than removing it.            |
| Installed `skill://writing-for-agents`                                                                                                              | Conditional references; every line must change behavior or it is a no-op.                                                                       | Keep only the universal path in `SKILL.md`; branch details behind named references.          |
| [Official best practices](https://agentskills.io/skill-creation/best-practices)                                                                     | Coherent scope; defaults not menus; calibrate specificity to fragile operations; cut what the agent would get right anyway.                     | Preserve all outcomes, simplify the decision surface, keep fragile engine commands explicit. |
| [Official evaluation guidance](https://agentskills.io/skill-creation/evaluating-skills)                                                             | Run old vs new on realistic tasks; grade against evidence, not phrases; inspect traces.                                                         | Four paired cases before claiming effectiveness.                                             |
| [OneWave-AI design-tokens-sync](https://raw.githubusercontent.com/OneWave-AI/claude-skills/main/design-tokens-sync/SKILL.md)                        | Audit first; ask which source is canonical before touching anything; exact matches automatic, near-matches per-case; never auto-delete orphans. | Start with canonical authority; review-only sessions produce no project writes.              |
| [nextlevelbuilder design-system](https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/design-system/SKILL.md) | Useful token layering plus unrelated slide generation and extra asset tooling in one skill.                                                     | Negative example: do not expand `design-tokens` into presentations or tangential tooling.    |

## Corrections to prior audit

- Explicit `policy.allow_implicit_invocation: true` is **not** a defect; upstream formatting is not a local correctness requirement.
- `--format none` is **not** a supported `token-engine build` flag; never recommend it.
- The delta-lightness guarantee in `references/contrast.md` was disproved by measurement (documented $\Delta L=0.45$ yields 3.49:1 / APCA 24, not 4.5:1 / 60); **done** — the current `src/skills/design-tokens/references/contrast.md` already states this correction.
- The prior audit's remediation directions otherwise stand and are **done** in the current skill: preserve spec overrides, keep the audit gate, fix the visualizer selector/spec overwrite, and terminate review-only flows.

## Fixture preparation recipes (for paired evaluation)

All fixtures are prepared outside the repository with the unchanged engine via `node --experimental-strip-types --import ./test/loader.mjs --input-type=module` (import `runCli` from `./src/cli/index.ts` before changing cwd).

1. **Create:** `package.json` + `BRAND.md` with cerulean `{l:0.6,c:0.15,h:250}`, amethyst `{l:0.6,c:0.12,h:285}`, sky `{l:0.6,c:0.1,h:215}`, Inter/system sans 16px 1.25, comfortable density, soft radii.
2. **Improve:** spec above + guide `Preserve this blue-gray product identity.` + `overrides.light['semantic.color.text.secondary']='{color.white}'`, then `runCli(['generate','--spec','tokens.config.json','--out','tokens'])` (audit expected to fail in prep). Add `src/hud.css` importing `../build/engine/tokens.css` with a hardcoded `.hint` color, and `tokens/component/company.tokens.json`.
3. **Review:** byte-identical clone of the improve fixture.
4. **Authority:** two valid specs (`tokens.config.json`, `legacy/tokens.config.json`) with different palettes plus two documents each naming one canonical, neither superseding.
