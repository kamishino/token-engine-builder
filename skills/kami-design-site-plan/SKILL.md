---
name: kami-design-site-plan
description: 'Plan a website before designing it: purpose, sitemap, minimum complete page types, user journeys and their required states. Use when the user wants a site map or information architecture, asks which pages a website needs, describes a website or storefront idea, or wants a structure confirmed before kami-design-prototype explores a visual style. This is not an SEO sitemap.xml task and not a visual design task.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Site Plan

A website is only as complete as its journeys. This skill turns a purpose and whatever evidence exists into a confirmed sitemap, page-type coverage and user flows — the structural plan that later design work must satisfy. It never chooses a visual style and never builds pages.

## What this produces

One plan document, default `<consumer-project>/.kami-design/site-plan.md` (`.kami-design/plans/<brief>.md` when one project holds unrelated briefs), using [templates/website-plan.md](templates/website-plan.md) as the schema. It is readable without a tool, reviewable by a non-designer and reusable by any implementation step.

The reviewed Markdown owns the rationale, evidence and approval record. Its single fenced `json` block owns the structural facts: sitemap, page inventory, journeys and the representative style-trial set. Implementation reads that block at build time, so structure never needs a second hand-maintained copy.

Read the project's `.kami-design/workspace.md` index first when it exists; it names the canonical plan and the experiment records. If the index is absent, propose the default location and record it once the plan is written.

The plan contains no wireframes, colours or fonts. Visual decisions belong in the prototype's experiment record.

Planning can succeed without a workbench. If the human only wanted the structure, stop there.

## 1. Inspect

Read the project before asking anything: existing routes, navigation, pages, docs, prior plans and any supplied reference.

- A URL reference supplies inspected destinations and their links. Record what you actually loaded.
- A screenshot supplies visible layout and page evidence only; it never proves a complete information architecture, hidden destinations, legal obligations or behaviour.
- An existing plan or sitemap is authoritative until the human says otherwise.

Label each material claim `observed` (inspected), `estimated` (inferred from visible material), `proposed` (your suggestion) or `unknown`. Never present an estimate as extracted evidence.

## 2. Interview

Ask only what the evidence cannot answer, and batch the questions. Cover:

- What the website is for, who it serves and what success looks like.
- The primary action or transaction, and any secondary goals.
- Content or catalogue realities: what actually exists to publish.
- Known obligations (support, policy, accessibility, legal) and who owns them.
- Which reference destinations are requirements, which are inspiration, and which are simply not needed.

If an answer determines whether the plan can define required coverage or a journey's success, stop and ask. A confident guess is not a confirmed requirement. Suggested page lists belong in your proposal, not in the question as assumed scope.

## 3. Derive the plan

Work outward from goals:

1. Journeys: each goal-directed path, with observable success and the states that can block it.
2. Destinations: the pages and states those journeys need. Every required destination records a reason tied to a confirmed goal, obligation or business requirement.
3. Sitemap: the hierarchy and parent relationships of those destinations.
4. Page types: group destinations that share purpose and structure; many product or article URLs are instances of one type.
5. Representative set: the smallest varied subset that would exercise a visual style trial — different compositions, content density and controls. It is a trial subset, not a licence to omit confirmed coverage.

Distinguish page types from page instances and from interaction states. A cart may be a drawer, a step or a page; decide from the journey, then name it precisely. Separate `internal` destinations from `external boundary` steps the prototype cannot own, such as real payment, authentication or delivery tracking.

Coverage is the minimum that makes the confirmed journeys completable, not the fewest screens and not every URL in the reference. Add alternate and error states where their absence would hide an uncompletable task; do not enumerate state combinations.

See [references/planning-and-handoff.md](references/planning-and-handoff.md) for domain prompts, evidence rules, coverage tests and the handoff contract; the typed-block schema itself lives in [templates/website-plan.md](templates/website-plan.md).

## 4. Confirm

Present the plan for confirmation: goals, sitemap, page inventory with reasons, journeys with success conditions, representative set and open decisions.

Present the structure through the sitemap review in [references/sitemap-review.md](references/sitemap-review.md): serve the agreed source path live or export a revision-stamped snapshot, read back the source path and revision before presenting, open the actual rendered view, and relay only the human's real structural reaction. A review is never approval; approval is recorded only in the source plan.

Recommend a resolution for each open decision. Ask the human to confirm or correct it and wait for the reply. Approval of structure is not approval of a visual style, and a later style rejection never invalidates the structure.

## 5. Write and hand off

Only after the human confirms structure, write the plan to the agreed path. Keep unrelated files untouched; if the path exists, preserve content this change does not own.

Mark the document's structural status as confirmed, with the date and the decisions the human made. Keep unresolved items visibly open rather than silently deciding them.

Then hand off: state the plan path, the confirmed required page count and types, the primary journey, and which pages form the representative set. If the human wants visual work, hand off to `kami-design-prototype` with that plan; do not scaffold, style or build pages here.

## Revising a plan

A revision changes only the affected goals, destinations or journeys. Reopen the decisions those changes touch, keep the rest of the confirmed structure intact, and say what changed and why.

New destinations discovered later — during design exploration or implementation — are amendments proposed to the human, not silent additions. Review a revised draft through [references/sitemap-review.md](references/sitemap-review.md) as a proposal: never present it as the confirmed baseline, and a change to confirmed scope stays proposed until the human confirms it.

## Rules

- Never infer a complete sitemap from one screenshot, theme demo or homepage.
- Never copy a reference site's full destination set as mandatory scope; justify each required page from this project's goals.
- Never manufacture jurisdiction-specific legal or policy pages; identify the obligation and let the human confirm what it requires.
- Never let a style reference supply requirements it cannot prove.
- Never treat a page type as finished work, or an instance count as coverage.
- Keep findings separate from decisions: evidence, then proposal, then confirmed structure.
- Do not create a workbench, tokens or UI in this skill.
- Never treat a sitemap review snapshot or live view as approval, and never imply implementation approval from it.
- Never hand-edit review output; serve or export only the agreed source path, defaulting to proposed drafts.
