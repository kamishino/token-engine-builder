---
name: kami-design-guide
description: 'Route design work to the right discipline: website structure, visual prototyping, or application tokens. Hand-invoked guide; it does not own project state or replace the skills it points at.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
disable-model-invocation: true
---

# Kami Design Guide

An optional entry point for design work in a project that uses the shared design workspace. It helps choose the next useful action and hands off to the owning skill. It never replaces that skill, owns no plan or token authority, and does not run a lifecycle on its own.

## When this runs

Use it when the request is about a website or design system but the right starting point is unclear, or when returning to a project after time away. Do not use it to bypass a skill: the skills remain independently invocable, and every handoff still needs its owning discipline.

## 1. Read the project

Inspect `.kami-design/workspace.md` when it exists. It names the canonical plan, experiment records, handoffs and the project's native application paths. Read the specific artifacts the request touches rather than every file.

Classify the request against these needs:

| Need | Owning discipline | Typical trigger |
| --- | --- | --- |
| Structure undecided: pages, journeys, coverage | `kami-design-site-plan` | "Which pages do we need?", "Plan the site", a new website idea |
| Visual direction or a multi-page prototype | `kami-design-prototype` | "Try this style", "Show the pages", "Make the prototype" |
| Application token authoring or repair | `kami-design-tokens` | "Set up the palette", "Fix contrast", "Adopt these tokens" |
| Missing toolchain, formatter or compiler prerequisites | `kami-design-token-setup` (human-invoked) | No token build, no stylelint, no Sass structure |

If the request spans several, name the order and the approval each one needs. Structure precedes visual exploration; adoption follows accepted evidence and its own authorization.

## 2. Check what already exists

- A confirmed plan is reused, never rediscovered.
- An existing approved direction keeps its approval; only a changed material decision reopens it.
- Review-only work returns findings and stops.
- A missing prerequisite is named and the human is asked to invoke `kami-design-token-setup`; this skill never installs tools or impersonates that hand-invoked step.

Ask only when the workspace index or artifacts cannot answer: where the project root is, which plan is current, or whether an unrecorded approval exists. State your recommendation with the question.

## 3. Hand off

Load the owning skill with the harness's skill mechanism (one skill per call), or tell the human to invoke the hand-invoked one. Give it a scoped design handoff using the packaged `templates/design-workspace/handoff.md`: the outcome wanted, linked inputs, approval evidence, constraints and the return point.

If the project has no `.kami-design/workspace.md`, propose the default hub and offer to create it from the packaged `templates/design-workspace/workspace.md` resource. Create nothing without authorization.

## 4. Stop

A successful guide run ends with one of: a handoff the owning skill has started, a precise question the human must answer, or a statement that no design work is needed. It does not continue into authoring, generating tokens or building pages.

## Rules

- This guide is optional and human-invoked. Never present it as the required way to use the skills.
- Never keep separate project state; `.kami-design/workspace.md` and the linked artifacts stay authoritative.
- Never infer approval, ownership or a native application path.
- Never auto-invoke `kami-design-token-setup`, install dependencies or commit.
- Keep the chosen discipline's own gates: structure confirmation, style acceptance and adoption authorization remain separate.
