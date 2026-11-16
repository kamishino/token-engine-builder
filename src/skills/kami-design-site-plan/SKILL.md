---
name: kami-design-site-plan
description: 'Plan website structure: purpose, sitemap, required page types, journeys and blocking states. Use for page-scope questions and structural planning or review before visual prototyping; advice stays in chat unless saving or an interactive review is authorized. Not SEO sitemap.xml, consumer visual design or page implementation.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Site Plan

A website is only as complete as its journeys. This skill turns a purpose and whatever evidence exists into a confirmed sitemap, page-type coverage and user flows — the structural plan that later design work must satisfy. It never chooses a visual style and never builds pages.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, server launch, or writes. Resolve the consumer project, hub, and owned artifacts first and reuse them; create missing workspace state only when the task authorizes writing. Path authorization and structural approval stay separate.

## What this produces

One plan document, default `<consumer-project>/.kami-design/site-plan.md` (`.kami-design/plans/<brief>.md` when one project holds unrelated briefs), using [templates/website-plan.md](templates/website-plan.md) as the schema. It is readable without a tool, reviewable by a non-designer and reusable by any implementation step.

The reviewed Markdown owns the rationale, evidence and approval record. Its single fenced `json` block owns the structural facts: sitemap, page inventory, journeys and the representative style-trial set. Implementation reads that block at build time, so structure never needs a second hand-maintained copy.

Resolve the consumer hub and owned artifacts through the Workspace first procedure above; it names the canonical plan and the experiment records. If the index is absent, propose the default location and record it once the plan is written.

The plan contains no wireframes, colours or fonts. Visual decisions belong in the prototype's experiment record.

Planning can succeed without a workbench. If the human only wanted the structure, stop there. A question about which pages are needed is answered in chat; persisting a plan or opening its review needs the corresponding authorization.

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

For an initial plan, write the proposed document at its authorized path first (see §5); `scaffold` needs that file. Then present the structure through a sitemap review workspace ([references/sitemap-review.md](references/sitemap-review.md)): scaffold the agreed plan into `<hub>/plans/<name>/review/`, serve that root live, read back the workspace path plus plan and review revisions before presenting, open the actual rendered UI, and relay only the human's real structural reaction.

A review request is read-only unless the human authorizes this facilitated-review scope: the plan path, workspace/review path, hub index update, and live server. Ask once for any missing permission; a declined request returns the proposal in chat. Authorization to create and serve the review does not authorize presentation saves or structural confirmation. A review is never approval; approval is recorded only in the source plan.

Recommend a resolution for each open decision. Ask the human to confirm or correct it and wait for the reply. Approval of structure is not approval of a visual style, and a later style rejection never invalidates the structure.

## 5. Write and hand off

The file path and structural approval are separate authorizations. An explicit request to create or revise the planning files covers the path; ask only when ownership or the path is unclear.

The initial proposed document was written before visualization in §4, at the agreed primary path (normally `.kami-design/site-plan.md`, or `.kami-design/plans/<brief>.md` when one project holds unrelated briefs), and its path recorded in the existing workspace index. Only after the human confirms structure, mark the document's structural status as confirmed, with the date and the decisions the human made. Keep unrelated files untouched; if the path exists, preserve content this change does not own. Keep unresolved items visibly open rather than silently deciding them.

Then hand off: state the plan path, the confirmed required page count and types, the primary journey, and which pages form the representative set. If the human wants visual work, hand off to `kami-design-prototype` with that plan; this skill builds planning views and content-region templates, not functioning application pages or consumer-brand prototypes.

## Revising a plan

A revision changes only the affected goals, destinations or journeys. Reopen the decisions those changes touch, keep the rest of the confirmed structure intact, and say what changed and why.

For an already-confirmed plan, preserve the canonical file byte-for-byte while the amendment is undecided. Put the full proposed revision at `.kami-design/plans/proposals/<brief>.md`, with proposed status and a rationale reference to its confirmed baseline and revision; derive `<brief>` from the confirmed filename without `.md`. If an unrelated proposal already occupies that name, stop that write branch and resolve ownership; never overwrite it implicitly. Review the proposal through its own review workspace, never as the confirmed baseline: the review name is derived from the plan filename, so scaffold proposals with an explicit `--name <brief>-proposal` to keep their root, hub block and snapshots distinct from the baseline's `<brief>` review.

New destinations discovered later — during design exploration or implementation — are amendments proposed to the human, not silent additions. A change to confirmed scope stays proposed until the human confirms it; only the human's actual confirmation permits canonical replacement and prototype handoff. When accepted, apply only the approved source changes, record approval evidence in the canonical plan, mark the proposal superseded in its rationale, and leave previously shared snapshots unchanged.

## Review workspaces

Generate and publish the visual review with the packaged CLI:

```sh
node <skill-root>/scripts/sitemap-review.mjs scaffold --plan <file.md> [--workspace <hub>] [--name <kebab-name>]
node <skill-root>/scripts/sitemap-review.mjs build --root <review-workspace>
node <skill-root>/scripts/sitemap-review.mjs serve --root <review-workspace>
node <skill-root>/scripts/sitemap-review.mjs export --root <review-workspace> [--out <empty-directory>]
```

**Before running a command:** state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

Scaffold copies editable presentation sources (styles, tokens, common patterns, per-type schematics) under `<hub>/plans/<name>/review/src/`, generates schematics for every internal plan type, builds disposable `public/` output, and links the review from the hub index. The plan itself is never created or edited by these commands; the default hub is cwd-relative `.kami-design`.

The browser offers three planning styles, a connected org chart, in-plan and common-pattern page-type galleries, region editing, appearance controls, and explicit Save/Reset plus immutable snapshot export. Saved presentation edits change only owned workspace sources and rebuild public output; region edits are proposed schematic information, never structural approval. A saved snapshot never changes underneath feedback. See [references/sitemap-review.md](references/sitemap-review.md) for the verification checklist.

## Rules

- Never infer a complete sitemap from one screenshot, theme demo or homepage.
- Never copy a reference site's full destination set as mandatory scope; justify each required page from this project's goals.
- Never manufacture jurisdiction-specific legal or policy pages; identify the obligation and let the human confirm what it requires.
- Never let a style reference supply requirements it cannot prove.
- Never treat a page type as finished work, or an instance count as coverage.
- Keep findings separate from decisions: evidence, then proposal, then confirmed structure.
- Do not build a workbench, functioning application pages, or consumer-brand prototypes in this skill. Planning views and content-region schematics are in scope; application behavior is not.
- Never treat a sitemap review snapshot or live view as approval, and never imply implementation approval from it.
- Never hand-edit a shared snapshot; scaffold or serve only the agreed source path, defaulting to proposed drafts. Saved presentation edits change planning sources, never plan structure or approvals.
