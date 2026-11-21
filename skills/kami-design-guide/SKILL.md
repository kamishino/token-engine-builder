---
name: kami-design-guide
description: 'Choose which Kami Design skill fits a design request: website structure, a visual prototype, or application tokens. Hand-invoked; it routes and hands off, and never owns project state.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
disable-model-invocation: true
---

# Kami Design Guide

An optional entry point for design work in a project that uses the shared design workspace. It helps choose the next useful action and hands off to the owning skill. It never replaces that skill, owns no plan or token authority, and does not run a lifecycle on its own.

Use it when the request is about a website or design system but the right starting point is unclear, or when returning to a project after time away. Do not use it to bypass a skill: the skills remain independently invocable, and every handoff still needs its owning discipline.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions or handoffs, and follow it. Routing never authors: review-only and guide-only invocations inspect and report without hub creation.

## Routes

| Need | Owning discipline | Typical trigger |
| --- | --- | --- |
| Structure undecided: pages, journeys, coverage | `kami-design-site-plan` | "Which pages do we need?", "Plan the site", a new website idea |
| Visual direction or a multi-page prototype | `kami-design-prototype` | "Try this style", "Show the pages", "Make the prototype" |
| Application token authoring or repair | `kami-design-tokens` | "Set up the palette", "Fix contrast", "Adopt these tokens" |
| Missing toolchain, formatter or compiler prerequisites | `kami-design-token-setup` (human-invoked) | No token build, no stylelint, no Sass structure |
| Seeing how the skills connect or what the workspace contains | The workspace explorer: read [references/workspace-explorer.md](references/workspace-explorer.md) | "Show me the workspace", "How do the skills hand off?" |

## 1. Read the project

Inspect `.kami-design/workspace.md` when it exists. It names the canonical plan, experiment records, handoffs and the project's native application paths. Read the specific artifacts the request touches rather than every file, then classify the request against the routes.

If the request spans several, name the order and the approval each one needs. Structure precedes visual exploration; adoption follows accepted evidence and its own authorization. A sandbox experiment that needs different destinations still goes to `kami-design-site-plan`, which records a separately approved prototype plan; it never widens the intended site by implication, and layout or component work with unchanged journeys needs no plan.

Ask only when the workspace index or artifacts cannot answer, and state the recommendation with the question.

**Done when**: the request is classified to one route or an ordered list of routes, each with the approval it needs.

## 2. Hand off

Before handing off: a confirmed plan is reused, never rediscovered; an approved direction keeps its approval unless the request changes a material decision; review-only work returns findings and stops; and a missing prerequisite sends the human to the hand-invoked `kami-design-token-setup`, never an install impersonation.

Load the owning skill with the harness's skill mechanism (one skill per call), or tell the human to invoke the hand-invoked one. Give it a scoped design handoff using the packaged `templates/design-workspace/handoff.md`: the outcome wanted, linked inputs, approval evidence, constraints and the return point.

If the project has no `.kami-design/workspace.md`, name the default hub and hand off to the owning authoring skill.

**Done when**: the run ends with one of: a handoff the owning skill has started, a precise question the human must answer, or a statement that no design work is needed.

## Workspace view, only when asked

A request to _see_ how the skills connect or what this workspace contains may open the packaged read-only explorer. Ordinary routing never starts this server.

```sh
node <skill-root>/scripts/workspace-view.mjs serve --workspace <hub>
```

**Before running a command:** state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

Resolve `<hub>` through the Workspace first procedure above (an explicit hub path, else the established project's `.kami-design`). State the resolved hub, then open the printed local URL. Refresh only when the human asks or the index changed; a failed refresh must be reported as stale, never presented as a new observation.

## Rules

- This guide is optional and human-invoked. Never present it as the required way to use the skills.
- Never keep separate project state; `.kami-design/workspace.md` and the linked artifacts stay authoritative. The guide never creates, edits or indexes hub state itself, even when asked to do so in this run.
- Never infer approval, ownership or a native application path.
- Never auto-invoke `kami-design-token-setup`, install dependencies or commit.
- Never continue into authoring, generating tokens or building pages.
- Keep the chosen discipline's own gates: structure confirmation, style acceptance and adoption authorization remain separate.
- The explorer is an inspection surface, not a status tracker, approval console or skill launcher: it reads the index and recognized metadata, serves no artifact bodies, and never invokes a skill or writes hub state.
