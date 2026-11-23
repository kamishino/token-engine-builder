---
name: kami-design-tokens
description: "Create, audit and repair an application's design tokens: colour palettes, contrast and accessibility, dark mode, OKLCH scales and token integration. Not for site planning or prototypes. A project with no token build needs the human-invoked kami-design-token-setup first."
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Tokens

Inspect the project, choose the smallest justified route, validate and propose with exact math, wait for review, then edit the authored token JSON and verify. The token tree (`tokens/**`: primitive, semantic, component plus sparse appearance themes) is the authority; the project-local engine audits and compiles it. Edit `tokens/**`, never generated files.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, or writes, and follow it. Read the hub's `Application target` section for the authored token root, token engine, build command, derived outputs and styles root, and use those recorded values instead of rediscovering them; a value recorded as `none` or missing is discovered from the project and stated in the brief.

**Before running a command:** state the resolved engine path. Prefer the project-local engine at `.kami-design/tools/token-engine/scripts/token-engine.mjs`; otherwise use `<skill-root>/scripts/token-engine.mjs` and resolve `<skill-root>` out loud. Before relying on a project-local engine, run `node <skill-root>/scripts/token-engine.mjs install --root . --check`. If it reports `outdated` or `unstamped`, stop and ask the human to run `kami-design-token-setup` to upgrade it: an older engine silently ignores flags these instructions pass. Never upgrade it yourself. Never run a command containing literal `<` or `>`. If no engine exists, stop and tell the human to run the hand-invoked `kami-design-token-setup` skill.

## Routes

Step 1 chooses one route; read a reference only when the work reaches it.

| Route | When | Read |
| --- | --- | --- |
| `review` | The request asks for a report only | [references/diagnose-and-report.md](references/diagnose-and-report.md); ends after step 2 |
| `improve` | A token tree with at least one theme exists | [references/token-system.md](references/token-system.md), [references/engine-and-build.md](references/engine-and-build.md) |
| `create` | No usable token tree exists | [references/engine-and-build.md](references/engine-and-build.md), [references/token-system.md](references/token-system.md) |

| Also read | When |
| --- | --- |
| [references/discovery-and-evidence.md](references/discovery-and-evidence.md) | The evidence conflicts or is unclear, or candidates come from `extract` |
| [references/palette-from-adjectives.md](references/palette-from-adjectives.md) | The brand is described in words, with no concrete colour to start from |
| [references/palette.md](references/palette.md) | Adding or changing palette colours, deriving secondary or accent colours, or naming primitive colours |
| "Adding an appearance" in [references/token-system.md](references/token-system.md) | Adding a dark, high-contrast or custom theme |
| [references/contrast.md](references/contrast.md) | Interpreting an audit failure or proposing a remedy |
| [references/workbench-evidence.md](references/workbench-evidence.md) | Adopting prototype evidence into the application |
| [references/figma-interoperability.md](references/figma-interoperability.md) | The human asks about Figma |
| [references/fowler-tier-mapping.md](references/fowler-tier-mapping.md) | The human asks how the tiers map to Fowler's token model |

## 1. Inspect and route

Read the request with package/config files, styles, the token tree, and brand documents. Then inspect state with the engine, telling it where this project keeps things:

```sh
node <engine> route --root . --tokens <tokenRoot> --build <outDir> --spec <recipe> --json
node <engine> diagnose --root . --tokens <tokenRoot> --build <outDir> --spec <recipe>
```

Take the three paths from the hub's `Application target`. Omit a flag only when its value is not recorded: the engine then looks for `tokens/`, `build/` and `tokens.config.json` under the root, and reports a tree kept anywhere else as `missing`. State in the brief which paths you passed.

Treat the engine's recommendations as evidence, not authorization. The engine reports state; you choose the route. In the `route --json` output, `state.tokens.status` of `missing`, or `present` with an empty `themes` list, means `create`; a present tree with at least one theme means `improve`; `review` is chosen by the request, never by the engine. Before accepting `create`, confirm the project holds no token tree at another path. `nextActions` suggest a command or skill to consider, not a route.

Present a short brief: `"<path>: <fact>"` evidence lines, the route, why, and what stays versus changes. Never ask for a fact you can read. Conflicting canonical sources pause for the human's choice; nothing is written.

**Done when**: the brief names the route, the token root and its evidence, and no project file has changed.

## 2. Validate and propose

- **Review:** follow the diagnose-and-report reference and finish. Review-only ends here.
- **Improve:** run `node <engine> audit --tokens <tokenRoot> --theme all --dry-run` (read-only, no stamp). Change only the requested roles; preserve palette, type, density and radii unless the request or the human changes them. Adopting prototype evidence requires the adoption handoff described in the workbench-evidence reference; without it, stop and report what is missing.
- **Create:** do not audit a tree that does not exist. Prepare the complete bootstrap proposal and its resolved empty destination, show the proposal, and wait for the human's review. Bootstrap generation is a separate, explicit step after that approval. A proposal recipe may live in OS temp; persisting one in the consumer is allowed only when the reviewed scope names it.
- Compute exact values by importing the engine's pure helpers — `parseToOklch`, `dtcgColorValue`, `buildRamp`, `checkContrast`, `typographyScale`, `spacingScale`, `radiusScale`, `pairedLineHeights`, `buildHarmony`, `nearestColorName` — rather than estimating color, contrast, harmonies or names.
- Present the scoped diff: token paths, old → new aliases/values, unresolved choices, and what will not change. Wait for the human's review.

**Done when**: measured evidence supports the proposal, the change is scoped, and the human has reviewed it.

## 3. Apply the reviewed change

Edit the authored baseline or the selected theme overlay only. Keep the tier chain: primitive raw, semantic → primitive, component → semantic.

**Done when**: the reviewed edits are written, only scoped token source files changed, and any required adoption record is limited to the handoff Result body plus affected workspace-index entries.

## 4. Verify the requested outcome

Run `node <engine> audit --tokens <tokenRoot> --theme all` (writes the coverage stamp), then the recorded `Build command` (normally the project's `tokens:build`), or the engine build when none is recorded, to compile. Inspect changed application usage when integration was requested, and compare with the brief: requested defects addressed, no unrelated identity change.

Report measured results separately from design acceptance.

**Done when**: the audit and build reflect the reviewed change, and the report names any unverified surface.

## Rules

- Never regenerate the tree to apply a remedy. An existing token tree always takes the improve route.
- `tokens.config.json` is an optional bootstrap proposal and audit-floor source, not a live override.
- A workbench brief is sandbox evidence, never an application tree.
- Never install a second compiler, and never use `--allow-unaudited` to get past a failing audit.
- Never invent a pass.
- Figma exchange is lossy and never a live sync: native modes, Tokens Studio and the CLI bridge are different paths. Promise none of them before reading the Figma reference.

## Checklist before yielding

- [ ] The route/scope brief preceded every mutation, or the review ended with findings only.
- [ ] Audit evidence is measured; no `--allow-unaudited` bypass was used.
- [ ] Token edits kept the strict tier chain and touched only reviewed paths, plus the permitted handoff Result body and affected index entries.
- [ ] Identity and integration claims match the verified result, or remaining gaps are stated.
