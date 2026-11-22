# Kami Design Tokens

`kami-design-tokens` handles application token work: inspect the project, validate evidence, propose a scoped change, wait for human review, edit the authored token JSON, and verify the measured result.

The token tree is the authority. The project-local engine audits and compiles it.

## What it does

The skill works on three routes:

| Route       | Meaning                                                                   |
| ----------- | ------------------------------------------------------------------------- |
| **Review**  | Inspect and report; no token mutation                                     |
| **Improve** | Preserve the existing system and repair only the requested roles          |
| **Create**  | Propose a coherent initial system, then bootstrap a fresh tree explicitly |

It keeps the three-tier chain: primitive values are raw; semantic tokens alias primitives; component tokens alias semantic roles. Appearance themes are sparse overlays, not full copies or alternative tiers.

A passing audit proves the configured contrast checks. It does not prove design acceptance, adoption authorization, or that a page looks right.

## When to reach for it

| Your situation                                                | Reach for                                 |
| ------------------------------------------------------------- | ----------------------------------------- |
| Create a palette or initial token system                      | This skill                                |
| Fix contrast or dark/high-contrast aliases                    | This skill                                |
| Migrate raw hexes or refactor an existing token tree          | This skill                                |
| Inspect tokens without changing them                          | This skill, review route                  |
| Install the engine, formatter, linter, or seed a missing tree | [Token setup](kami-design-token-setup.md) |
| Try a visual direction in a sandbox                           | [Prototype](kami-design-prototype.md)     |
| Plan website structure                                        | [Site plan](kami-design-site-plan.md)     |

## Prerequisites

- A project-local token engine when one already exists. If none exists, stop and send the human to the hand-invoked [Token setup](kami-design-token-setup.md); do not install one here.
- Authored token JSON, or an explicitly approved fresh bootstrap. `tokens.config.json` is an optional bootstrap proposal and audit-floor source, not a live override.
- The token root and derived-output paths from the project or workspace index.
- No second production compiler.

## How the workflow runs

1. **Inspect and route.** Read the request, package/config files, styles, token tree, and brand documents. Run the engine’s route and diagnose commands with the token root, output folder and recipe path recorded in the hub, and treat their recommendations as evidence, not authorization. Present a short brief: evidence path/fact, route, what stays, what changes, unresolved conflicts. No file changes yet.
2. **Validate and propose.** For review, follow the diagnose/report path and stop. For improve/create, run a read-only audit and compute exact values with the engine’s pure helpers rather than estimating. Propose a scoped diff with token paths, old → new values/aliases, unresolved choices, and what will not change. Wait for review.
3. **Apply.** Edit only the reviewed baseline or selected theme overlay. Never regenerate the tree to apply a remedy. Keep tier direction and token identity.
4. **Verify.** Run the audit that writes the coverage stamp, then the project’s `tokens:build` (or engine build). Inspect changed application usage only when integration was requested. Report measured results separately from design acceptance.
5. **Figma, only when asked.** Read the interoperability reference first. Native Figma modes, Tokens Studio, and the CLI conversion are different, lossy paths; none is live synchronization.

### Illustrative requests

**Contrast repair.** “Dark-mode secondary text is too faint; fix it.” Expected: inspect the relevant semantic/theme aliases, run a read-only audit, propose a scoped alias change with measured contrast, wait, edit the overlay, audit/build, and report the result without changing the palette.

**Review-only.** “Audit the token system and tell me what’s wrong; don’t change anything.” Expected: the engine’s HTML report in the OS temp directory, findings with measured evidence and limits, no edits, no build stamp, and a stop.

## Common questions

**Does `sync` regenerate tokens?** No. `sync` audits and compiles authored input. Bootstrap generation is a separate, explicit step into a fresh destination.

**Can I hand-edit compiled CSS?** No. The compiled output is disposable. Edit authored token JSON and rebuild.

**Is `tokens.config.json` the source of truth?** No. Authored JSON owns live values. The recipe is optional bootstrap/proposal input and cannot override compiled facts.

**Does a passing audit approve the design?** No. It verifies configured contrast pairs and theme coverage. Structural approval, style acceptance, and adoption authorization are separate human decisions.

**Can it adopt a prototype trial?** Only from an adoption handoff that `kami-design-prototype` writes after the human authorizes adoption, and then through the normal reviewed token workflow. A session trial or revision brief is evidence, not a saved token.

**Does the Figma command synchronize?** No. It is an explicit, lossy interchange path. Do not promise round-trip aliases or native OKLCH fidelity.

**Can it fix only one theme?** Yes, if that is the reviewed scope. A light-only audit cannot authorize unaudited dark or high-contrast output.

## It's working if

Expected by contract:

- A route/scope brief with evidence paths precedes any mutation.
- The audit is measured; no unaudited bypass is used for the reported result.
- The proposal is scoped and the human reviews it before the edit.
- Only reviewed token files change; the tier chain stays intact.
- The audit/build reflect the change, and unverified surfaces are named.
- The report does not call a technical pass design acceptance or adoption approval.

## Where it fits

- Follows [Token setup](kami-design-token-setup.md) only when Prerequisites were missing.
- Accepts evidence from [Prototype](kami-design-prototype.md), but adoption is separate.
- Depends on [Site plan](kami-design-site-plan.md) only when token work is part of a planned page-system adoption; token changes do not edit the plan.
- Layout and tier guidance: [`references/token-system.md`](../../src/skills/kami-design-tokens/references/token-system.md).
- Commands and bootstrap boundary: [`references/engine-and-build.md`](../../src/skills/kami-design-tokens/references/engine-and-build.md).
- Figma limits: [`references/figma-interoperability.md`](../../src/skills/kami-design-tokens/references/figma-interoperability.md).

Installation and inventory: [root README](../../README.md#install-the-skills). Decision vocabulary: [GLOSSARY](../../GLOSSARY.md).
