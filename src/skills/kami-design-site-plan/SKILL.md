---
name: kami-design-site-plan
description: "Plan a website's structure: which pages it needs, the sitemap, page types, user journeys and blocking states. Use for page-scope questions and for planning or reviewing structure before design. Not SEO sitemap.xml, visual design or page implementation."
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Site Plan

This skill turns a purpose and whatever evidence exists into a confirmed sitemap, page-type coverage and user flows. It never chooses a visual style and never builds pages.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, server launch, or writes, and follow it.

## What this produces

One plan document, default `.kami-design/site-plan.md` (`.kami-design/plans/<brief>.md` when one project holds unrelated briefs), following [templates/website-plan.md](templates/website-plan.md). The Markdown owns rationale, evidence and the approval record; its single fenced `json` block owns the structural facts that implementation reads at build time, so structure is never hand-copied. The plan holds no wireframes, colours or fonts; visual decisions belong in the prototype's experiment record.

If the index is absent, propose the default location and record it once the plan is written. If the human only wanted the structure, stop there. A question about which pages are needed is answered in chat; persisting a plan or opening its review needs its own authorization.

## Routes

A new plan runs steps 1–5 in order. Any other request takes one of these routes first:

- **Amendment** — the real website needs different destinations or journeys than its confirmed plan. Read [references/revising-a-plan.md](references/revising-a-plan.md). Only the human's confirmation replaces the canonical plan.
- **Prototype plan** — an experiment or demo needs other destinations or journeys while the intended site stays as confirmed. Read [references/prototype-plans.md](references/prototype-plans.md). The intended-site plan stays byte-identical.
- **No plan change** — styling, layout, components, copy or local state that changes no destination or journey outcome. Record it in the experiment's `reference-analysis.md`.
- **Review workspace** — showing a plan in the browser or exporting a snapshot. Read [references/sitemap-review.md](references/sitemap-review.md) before running `scaffold`, `build`, `serve` or `export`.

## 1. Inspect

Read the project before asking anything: existing routes, navigation, pages, docs, prior plans and any supplied reference.

- From a URL, record only the destinations and links you actually loaded.
- An existing plan or sitemap is authoritative until the human says otherwise.

Label each material claim `observed`, `estimated`, `proposed` or `unknown`. Never present an estimate as extracted evidence.

**Done when**: every material claim carries a label, and no question asks for a fact the project holds.

## 2. Interview

Ask only what the evidence cannot answer, and batch the questions. Cover:

- What the website is for, who it serves and what success looks like.
- The primary action or transaction, and any secondary goals.
- Content or catalogue realities: what actually exists to publish.
- Known obligations (support, policy, accessibility, legal) and who owns them.
- Which reference destinations are requirements, which are inspiration, and which are simply not needed.

If an answer determines whether the plan can define required coverage or a journey's success, stop and ask. A confident guess is not a confirmed requirement. Suggested page lists belong in your proposal, not in the question as assumed scope.

**Done when**: every answer that decides required coverage or a journey's success came from the human.

## 3. Derive the plan

Work outward from goals:

1. Journeys: each goal-directed path, with observable success and the states that can block it.
2. Destinations: the pages and states those journeys need. Every required destination records a reason tied to a confirmed goal, obligation or business requirement.
3. Sitemap: the hierarchy and parent relationships of those destinations.
4. Page types: group destinations that share purpose and structure.
5. Representative set: the smallest varied subset that would exercise a visual style trial. It is a trial subset, not a licence to omit confirmed coverage.

Coverage is the minimum that makes the confirmed journeys completable, not the fewest screens and not every URL in the reference. Mark steps the prototype cannot own, such as real payment or authentication, as external boundaries.

Read [references/planning-and-handoff.md](references/planning-and-handoff.md) for domain prompts, evidence rules, telling page types from instances and states, and the coverage test.

**Done when**: every required destination names its reason, every journey has an observable success and its blocking states, and the plan passes the coverage test.

## 4. Confirm

Present the plan for confirmation: goals, sitemap, page inventory with reasons, journeys with success conditions, representative set and open decisions.

For an initial plan, write the proposed document at its authorized path first (see step 5); `scaffold` needs that file. Then present the structure through a sitemap review workspace, following [references/sitemap-review.md](references/sitemap-review.md), and relay only the human's real structural reaction.

A review request is read-only unless the human authorizes the facilitated-review scope: the plan path, workspace/review path, hub index update, and live server. Ask once for any missing permission; a declined request returns the proposal in chat. Approval is recorded only in the source plan.

Recommend a resolution for each open decision. Ask the human to confirm or correct it and wait for the reply. Approval of structure is not approval of a visual style, and a later style rejection never invalidates the structure.

**Done when**: the human confirmed or corrected the structure, and every open decision is confirmed by them or still visibly open.

## 5. Write and hand off

The file path and structural approval are separate authorizations. An explicit request to create or revise the planning files covers the path; ask only when ownership or the path is unclear.

The proposed document was written in step 4 and its path recorded in the workspace index. Only after the human confirms structure, mark the document's structural status as confirmed, with the date and the decisions the human made. Keep unrelated files untouched; if the path exists, preserve content this change does not own. Keep unresolved items visibly open rather than silently deciding them.

Then hand off: run `inspect` on the confirmed plan and state, as printed, the plan path, its revision, the required page count and types, the primary journey, and which pages form the representative set.

```sh
node <skill-root>/scripts/sitemap-review.mjs inspect --plan <file.md> [--json]
```

**Before running a command:** state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

`inspect` is read-only. Use it whenever a plan revision or those counts must be stated; never tally them by hand. If the human wants visual work, hand off to `kami-design-prototype` with that plan, using the handoff contract in [references/planning-and-handoff.md](references/planning-and-handoff.md).

**Done when**: the plan records its structural status, date and decisions, the handoff states what `inspect` printed, and no unrelated file changed.

## Rules

- Never infer a complete sitemap from one screenshot, theme demo or homepage.
- Never copy a reference site's full destination set as mandatory scope or let a style reference supply requirements it cannot prove; justify each required page from this project's goals.
- Never manufacture jurisdiction-specific legal or policy pages; identify the obligation and let the human confirm what it requires.
- Never treat a page type as finished work, or an instance count as coverage.
- Keep findings separate from decisions: evidence, then proposal, then confirmed structure.
- Do not build a workbench, application pages or consumer-brand prototypes here; planning views and content-region schematics are in scope, application behavior is not.
- Never treat a sitemap review snapshot or live view as approval, and never imply implementation approval from it.
