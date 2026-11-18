# Kami Design Guide

`kami-design-guide` is an optional, hand-invoked router. It reads the project’s existing design artifacts, identifies the discipline that owns the next step, and hands off with a scoped request. It owns no plan, prototype, or token authority.

## What it does

The guide turns an unclear design request into one of three useful outcomes:

1. A scoped handoff to the owning skill.
2. A precise question for the human.
3. A statement that no design work is needed.

It reads `.kami-design/workspace.md` when present and the specific owned artifacts the request touches. It does not run a lifecycle, generate tokens, build pages, or replace the skill it points at.

## When to reach for it

Reach for the guide when the right starting point is unclear, or when returning to a project after time away.

| Your situation                                       | Reach for                                                 |
| ---------------------------------------------------- | --------------------------------------------------------- |
| “Which design step comes next?”                      | This guide                                                |
| “We need to decide which pages the site needs”       | [Site plan](kami-design-site-plan.md)                     |
| “Show me this style” or “make the prototype”         | [Prototype](kami-design-prototype.md)                     |
| “Fix the palette/contrast” or “adopt these tokens”   | [Tokens](kami-design-tokens.md)                           |
| No token build, Stylelint, Sass structure, or engine | [Token setup](kami-design-token-setup.md) — human-invoked |
| You already know the owning skill                    | Invoke it directly; the guide is optional                 |

The guide is hand-invoked metadata (`disable-model-invocation: true`, `allow_implicit_invocation: false`). Other skills may not invoke it for the human.

## Prerequisites

None beyond a project to inspect. A design workspace is optional; when the index is absent, the guide may propose the default hub but must not create it without authorization.

Ordinary routing needs no engine, build or server. The optional workspace explorer is an explicit inspection surface: it serves a read-only localhost view of the skill handoffs and the indexed artifacts, and never writes, executes a skill or supplies approval.

## Workspace explorer

When you ask to *see* how the skills connect or what the workspace contains, the guide can open a packaged read-only view:

```sh
node <skill-root>/scripts/workspace-view.mjs serve --workspace <hub>
```

It reads the index plus recognized metadata (a linked plan's structural revision and explicit recorded fields, and a review descriptor), groups artifacts by their owning discipline, and labels every value as recorded or observed. It serves no artifact bodies and offers no edit, run or approve controls; Refresh re-reads on request, and a failed read stays visibly stale. The full contract is in [`references/workspace-explorer.md`](../../src/skills/kami-design-guide/references/workspace-explorer.md).

## How routing works

1. **Read the project.** Inspect the workspace index, then only the artifacts the request touches: the confirmed plan, prototype record, authored token tree, or engine configuration.
2. **Classify the need.** Match the request to structure, visual exploration, application tokens, or missing prerequisites. If it spans several, name the order and each approval.
3. **Respect settled work.** A confirmed plan is reused. An approved direction keeps its approval unless the request changes a material decision. Review-only work returns findings and stops.
4. **Hand off.** Load the owning skill through the harness, or tell the human to invoke a hand-invoked one. Give a scoped handoff: requested outcome, linked inputs, approval evidence, constraints, and return point.
5. **Stop.** A successful run ends after the handoff, a precise question, or a no-work statement.

### Illustrative requests

These are examples, not recorded runs.

**Unclear returning project.** “I’m back on the storefront. We confirmed the plan last month; what now?” Expected: read the workspace and plan, route to prototype or tokens as appropriate, cite the plan and its approval, and stop.

**Bounded revision.** “The account area now needs a deletion journey.” Expected: route to site planning for a scoped structural amendment, preserving unrelated confirmed decisions. The guide does not edit the plan itself.

**Missing prerequisite.** “We need tokens but there’s no token build.” Expected: route to the human-invoked token setup, with the missing evidence named; never install or invoke setup on the human’s behalf.

## Common questions

**Is the guide required?** No. It is optional and should never be presented as the mandatory way to use Kami Design.

**Can it create the workspace?** It may propose the default hub and the shared workspace template, but creation requires authorization. It never keeps separate project state.

**Can it infer approval?** No. Structural approval, style acceptance, and adoption authorization remain separate decisions owned by their disciplines. The workspace explorer displays recorded status as recorded text; it never turns it into a verdict.

**What if the workspace is missing but the artifacts exist?** Read the artifacts the request names. Propose recording the index only after the owning decisions are clear; do not invent paths or approvals.

**Can it run token setup?** No. Token setup is hand-invoked and must not be auto-invoked.

## It's working if

Expected by contract:

- The response names one owning skill, the artifact it will inspect or produce, and the approval that ends the step.
- Existing plans and approvals are cited, not rediscovered.
- Review-only requests return findings and stop.
- No project file is changed, no setup is invoked, and no separate project state is created.

## Where it fits

The guide is an entry point, not a pipeline stage. Its neighbours are the disciplines it routes to:

- [Site plan](kami-design-site-plan.md) for structure.
- [Prototype](kami-design-prototype.md) for visual exploration.
- [Tokens](kami-design-tokens.md) for application token work.
- [Token setup](kami-design-token-setup.md) for missing prerequisites.

The workspace and handoff formats are described in the [family overview](README.md). The full routing contract is in [`src/skills/kami-design-guide/SKILL.md`](../../src/skills/kami-design-guide/SKILL.md).

Installation and inventory: [root README](../../README.md#install-the-skills). Decision vocabulary: [GLOSSARY](../../GLOSSARY.md).
