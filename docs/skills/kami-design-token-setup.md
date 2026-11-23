# Kami Design Token Setup

`kami-design-token-setup` is a hand-invoked preparation skill. It inspects a project, proposes one reviewed setup plan, installs or reuses a project-local token engine, and hands the project to the token authoring workflow.

It is agent-guided setup, not a standalone installer or a replacement for a human decision.

## What it does

The skill prepares a project to audit and compile authored token JSON with one project-local engine. It can also configure a formatter, Stylelint, optional Sass 7-1 or Tailwind architecture, and seed a 3-tier token tree when none exists.

A new Sass 7-1 starter is opt-in: it is copied only after explicit approval and only into an absent or empty styles root. Existing Sass trees keep their files and receive only a reviewed generated-token bridge; plain CSS/Tailwind projects skip the starter and bridge.

It writes or reuses:

```text
.kami-design/tools/token-engine/
  scripts/token-engine.mjs
  templates/tokens/
  assets/
```

The final handoff also describes the project’s token root, derived output, optional Sass bridge, formatter/linter configuration, and handoff to `kami-design-tokens`. The same paths and the build command are recorded in the `Application target` section of the hub index, which `kami-design-tokens` reads.

## When to reach for it

| Your situation                                       | Reach for                               |
| ---------------------------------------------------- | --------------------------------------- |
| No token build or token engine                       | This skill                              |
| No formatter, Stylelint, or chosen CSS architecture  | This skill                              |
| An existing token compiler needs a reviewed cutover  | This skill                              |
| Authored tokens and a working engine already compile | Skip to [Tokens](kami-design-tokens.md) |
| You only need a palette or contrast repair           | [Tokens](kami-design-tokens.md)         |

Token setup is human-invoked (`disable-model-invocation: true`, `allow_implicit_invocation: false`). No other skill should invoke it on the human’s behalf.

## Prerequisites

- A project with a `package.json`; if it is missing, the skill stops and asks the human to initialize the project.
- Node `>=22.12` for the packaged engine.
- A human available to confirm the setup plan before installation, seeding, or script replacement.
- A package manager and workspace root detectable by the skill.

No global installation of the engine, no consumer Style Dictionary dependency, and no second production compiler is required.

## How the workflow runs

1. **Inspect.** Detect the package manager/workspace root and classify the relevant slots with evidence paths: formatter, linter, CSS architecture, transformer, token root, output directory, and any existing compiler/build script.
2. **Propose one plan.** Name every source/destination pair, whether seeds will be created, the exact `tokens:build` script, whether a Sass bridge is needed, packages to install, files that will be created or preserved, and the proposed cutover for an existing compiler. Wait for confirmation.
3. **Install and wire.** Install the engine into `.kami-design/tools/token-engine/` with the engine’s `install` command, or upgrade an older copy, seed only when no authored tree exists, write only missing configs with `scaffold`, preserve unrelated files, and replace production ownership only for the reviewed scope.
4. **Verify.** Run a read-only audit, the build command, Sass compilation when applicable, and the formatter/linter checks. Correct newly created files; report pre-existing failures without editing them.
5. **Report and hand off.** Record the token root, engine, build command, derived outputs and styles root in the `Application target` section of the hub index, then state installed/kept/created/skipped items, the import order and the handoff to `kami-design-tokens`.

**Blocking rule:** if an existing compiler has required custom behavior with no engine equivalent, stop that consumer’s cutover and report the exact missing mapping. Do not keep two production writers or silently degrade the build.

### Illustrative requests

**Greenfield setup.** “This project has no token build or style tooling. Set it up.” Expected: inspect, propose engine/resources plus formatter/linter and a seed tree only if absent, wait, install, verify, and hand off paths and imports.

**Existing compiler cutover.** “We already compile tokens with a custom setup; replace it.” Expected: inventory the current paths and transforms, propose retirement of only the identified compiler-owned files, wait, and stop if a required transform has no equivalent.

## Common questions

**Is this skill always required?** No. It is for missing prerequisites or a reviewed compiler cutover. A project with a working engine can go directly to token authoring.

**Does it install Style Dictionary?** No. The current contract forbids installing Style Dictionary, Terrazzo, or any second production token compiler. The project-local engine is the compiler.

**Will it overwrite my token tree?** No. It seeds only when no authored token tree exists. Existing tokens and unrelated configuration are preserved.

**Will it uninstall old packages?** No. It preserves dependency declarations and lockfiles. The reviewed cutover may retire identified compiler-owned files, but it does not automatically remove packages.

**Does it commit?** No. It suggests a conventional commit message but performs no Git mutation.

**What does the Sass bridge do?** For a Sass 7–1 tree, `abstracts/_variables.scss` forwards the generated `tokens.scss`. CSS/Tailwind projects do not need the bridge.

## It's working if

Expected by contract:

- `.kami-design/tools/token-engine/` contains the engine, token templates, and assets.
- `tokens:build` invokes the project-local engine and never regenerates authored tokens.
- The read-only audit and build pass, and Sass compiles when present.
- Existing token trees, unrelated configuration, and custom Sass variables remain intact.
- The hub index records the engine path, token root, output directory, build command and styles root under `Application target`, and the report names the imports and the handoff to token authoring.

## Where it fits

- Precedes [Tokens](kami-design-tokens.md) when prerequisites are missing.
- Is optional for [Prototype](kami-design-prototype.md); a standalone sandbox compiles its own token sources.
- Does not authorize palette, contrast, or adoption decisions.
- Full contract: [`src/skills/kami-design-token-setup/SKILL.md`](../../src/skills/kami-design-token-setup/SKILL.md).
- Default configs, scripts and placeholders: [`references/detection-and-defaults.md`](../../src/skills/kami-design-token-setup/references/detection-and-defaults.md).

Installation and inventory: [root README](../../README.md#install-the-skills). Decision vocabulary: [GLOSSARY](../../GLOSSARY.md).
