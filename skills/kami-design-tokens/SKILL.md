---
name: kami-design-tokens
description: 'Design, audit and repair authored application design tokens: palettes, contrast, OKLCH, dark mode and token integration. Use for application token work, not website planning or sandbox UI construction. Missing compiler/tooling requires the human-invoked kami-design-token-setup.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Tokens

Inspect the project, choose the smallest justified route, validate and propose with exact math, wait for review, then edit the authored token JSON and verify. The token tree (`tokens/**`: primitive, semantic, component plus sparse appearance themes) is the authority; the project-local engine audits and compiles it.

Project workspace: resolve the consumer hub and reuse its owned artifacts through the Workspace first procedure below.

**Before running a command:** state the resolved engine path. Prefer the project-local engine at `.kami-design/tools/token-engine/scripts/token-engine.mjs`; otherwise use `<skill-root>/scripts/token-engine.mjs` and resolve `<skill-root>` out loud. Never run a command containing literal `<` or `>`. If no engine exists, stop and tell the human to run the hand-invoked `kami-design-token-setup` skill.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, or writes. Resolve the consumer project, hub, and owned artifacts first and reuse them; create missing workspace state only when the task authorizes writing. Read the hub's `Application target` section for the authored token root, token engine, build command, derived outputs and styles root, and use those recorded values instead of rediscovering them; a value recorded as `none` or missing is discovered from the project and stated in the brief. Prefer the project-local engine recorded there; never install a second compiler.

## Architecture: Seams and Decoupling

- **Interface:** authored token JSON in, derived stylesheets and docs out (CSS variables, Sass bridge, Tailwind `@theme`, typed exports, DESIGN.md).
- **Implementation:** OKLCH math, WCAG 2.1 + APCA audit, tier/alias validation, appearance composition and compilation inside the engine.
- **Rule:** edit `tokens/**`, never generated files. `tokens.config.json` is an optional bootstrap proposal and audit-floor source, not a live override.

## Process

### 1. Inspect and route

Read the request with package/config files, styles, the token tree, and brand documents; read [references/discovery-and-evidence.md](references/discovery-and-evidence.md) when the evidence conflicts or is unclear. Run `node <engine> route --root . --json` and `diagnose --root .`. Treat their recommendations as evidence, not authorization. The engine reports state; you choose the route. In the `route --json` output, `state.tokens.status` of `missing`, or `present` with an empty `themes` list, means `create`; a present tree with at least one theme means `improve`; `review` is chosen by the request, never by the engine. `nextActions` suggest a command or skill to consider, not a route.

Present a short brief: `"<path>: <fact>"` evidence lines, the route — `create` (no usable token tree), `improve` (preserve and repair), or `review` (report only) — why, and what stays versus changes. Never ask for a fact you can read. Conflicting canonical sources pause for the human's choice; nothing is written.

**Done when**: the brief names the route, the token root and its evidence, and no project file has changed.

### 2. Validate and propose

- **Review:** follow [references/diagnose-and-report.md](references/diagnose-and-report.md) and finish. Review-only ends here.
- Proposals: compute exact values by importing the engine's pure helpers — `parseToOklch`, `dtcgColorValue`, `buildRamp`, `checkContrast`, `typographyScale`, `spacingScale`, `radiusScale`, `pairedLineHeights` — rather than estimating color or contrast.
- **Improve:** read-only checks: `node <engine> audit --tokens <tokenRoot> --theme all --dry-run` (no stamp), plus `references/token-system.md` for the layout and tier rules. Change only the requested roles; preserve palette, type, density and radii unless the request or the human changes them. Palette work reads [references/palette.md](references/palette.md). Adopting prototype evidence requires the adoption handoff described in [references/workbench-evidence.md](references/workbench-evidence.md); without it, stop and report what is missing. A workbench brief is sandbox evidence, never an application tree.
- **Create:** do not audit a tree that does not exist. Prepare the complete bootstrap proposal and its resolved empty destination, show the read-back, and wait for the human's review. Bootstrap generation is a separate, explicit step after that approval; see [references/engine-and-build.md](references/engine-and-build.md). A proposal recipe may live in OS temp; persisting one in the consumer is allowed only when the reviewed scope names it. An existing token tree always takes the improve route.
- Present the scoped diff: token paths, old → new aliases/values, unresolved choices, and what will not change. Wait for the human's review.

**Done when**: measured evidence supports the proposal, the change is scoped, and the human has reviewed it.

### 3. Apply the reviewed change

Read [references/token-system.md](references/token-system.md) for the schema and [references/engine-and-build.md](references/engine-and-build.md) for commands. Edit the authored baseline or the selected theme overlay only. Keep the tier chain: primitive raw, semantic → primitive, component → semantic. Never regenerate the tree to apply a remedy.

**Done when**: the reviewed edits are written, only scoped token source files changed, and any required adoption record is limited to the handoff Result body plus affected workspace-index entries.

### 4. Verify the requested outcome

Run `node <engine> audit --tokens <tokenRoot> --theme all` (writes the coverage stamp), then the recorded `Build command` (normally the project's `tokens:build`), or the engine build when none is recorded, to compile. Read [references/contrast.md](references/contrast.md) when interpreting failures or remedies. Inspect changed application usage when integration was requested, and compare with the brief: requested defects addressed, no unrelated identity change.

Report measured results separately from design acceptance. Never invent a pass.

**Done when**: the audit and build reflect the reviewed change, and the report names any unverified surface.

### 5. Figma, only when asked

Read [references/figma-interoperability.md](references/figma-interoperability.md) before promising any Figma exchange. Native modes, Tokens Studio and the CLI bridge are different, lossy paths; none is a live sync.

## Pre-Yield Checklist

- [ ] The route/scope brief preceded every mutation, or the review ended with findings only.
- [ ] Audit evidence is measured; no `--allow-unaudited` bypass was used.
- [ ] Token edits kept the strict tier chain and touched only reviewed paths, plus the permitted handoff Result body and affected index entries.
- [ ] Identity and integration claims match the verified result, or remaining gaps are stated.
