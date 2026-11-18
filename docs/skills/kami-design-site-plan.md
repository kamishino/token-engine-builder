# Kami Design Site Plan

`kami-design-site-plan` turns a website purpose into a confirmed structural plan: goals, sitemap, page types, user journeys, required states, and a representative style-trial subset. It does not choose a visual style or build pages.

## What it does

The skill produces one plan document, normally `<project>/.kami-design/site-plan.md` (or `.kami-design/plans/<brief>.md` when one project has unrelated briefs). The reviewed Markdown carries rationale, evidence, and approval. A single fenced `json` block carries the machine-read structure the prototype uses.

The plan answers:

- What the website is for, who it serves, and what success looks like.
- Which destinations are required and why each exists.
- Which journeys must be completable, including the states that can block them.
- Which small, varied subset can exercise a visual style trial.

## When to reach for it

| Your situation                                            | Reach for                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------- |
| A new site or storefront, no agreed page inventory        | This skill                                                        |
| “Which pages do we need?” or “plan the site”              | This skill                                                        |
| An existing plan needs a bounded coverage change          | This skill, revision path                                         |
| You need an `sitemap.xml` for search engines              | Not this skill; this is information architecture                  |
| You want visual style or a built page                     | [Prototype](kami-design-prototype.md) after the plan is confirmed |
| You already have a confirmed plan and want implementation | The owning prototype or token workflow                            |

Planning does not require a prototype. If the human only wanted structure, the workflow stops after the confirmed plan.

## Prerequisites

- A consumer project location where the plan may be written, once the human confirms.
- Existing routes, navigation, docs, prior plans, or supplied references to inspect.
- No workbench, Vite toolchain, or application token engine.

A screenshot can supply visible layout evidence but cannot prove a complete information architecture. A URL can supply inspected destinations and links. An existing plan remains authoritative until the human says otherwise.

## How the workflow runs

1. **Inspect.** Read the project before asking questions: routes, navigation, pages, docs, prior plans, and any reference. Label material claims `observed`, `estimated`, `proposed`, or `unknown`.
2. **Interview.** Ask only what evidence cannot answer. Batch independent questions, give a recommendation, and stop when an answer determines coverage or a journey’s success. The actual contract is in [`src/skills/kami-design-site-plan/SKILL.md`](../../src/skills/kami-design-site-plan/SKILL.md).
3. **Derive the plan.** Work outward from goals: journeys → required destinations → sitemap → page types → representative trial subset. Distinguish page types from instances and interaction states.
4. **Confirm.** Present goals, sitemap, page inventory with reasons, journeys and success conditions, representative set, and open decisions — through a review workspace of the agreed source (scaffolded to `<hub>/plans/<name>/review/`, served live, exported as immutable HTML plus FreeMind `.mm` snapshots). Read back the workspace path and both revisions first, open the actual rendered UI, and relay only the human's real reaction. A review never counts as approval. Wait for the human.
5. **Write and hand off.** Path authorization and structural approval are separate: save an initial proposed plan before visualizing it. Only after confirmation, mark it confirmed. Then hand off the plan path, required page count and types, primary journey, and representative set. Do not build application pages here.

### Illustrative requests

**New site.** “We’re building a small furniture store. What pages do we need?” Expected: inspect available material, interview for goals/obligations/content realities, propose a goal-backed structure with journey states, and wait before writing.

**Bounded revision.** “Add an account-deletion journey to the existing plan.” Expected: reopen only the affected goals, destinations, and journeys; preserve unrelated confirmations; propose the amendment before writing.

## Common questions

**Can it infer a full sitemap from the homepage or a screenshot?** No. A single screen proves neither hidden destinations nor behaviour. State what is unknown.

**Must every reference destination be copied?** No. Each required page needs a reason tied to a confirmed goal, obligation, or business requirement.

**Can the plan include visual style?** No. Colour, type, and layout direction belong to the prototype’s experiment record. Structural approval is not style acceptance.

**Can it build a prototype afterward?** Only by handing off to the prototype skill. This skill does not scaffold, style, or build pages.

**How are later additions handled?** As proposed amendments. Reopen the decisions the change touches; do not silently add destinations to a confirmed plan.

**What if a demo needs different pages than the real site?** That is a prototype plan at `.kami-design/plans/prototypes/<name>.md`: the same schema, marked `Scope: prototype-only`, pinned to the baseline plan revision, and approved for that experiment only. It never widens the intended site, and promoting it into production is a separate amendment.

**How is the structure reviewed?** Read-only by default: a live localhost preview that follows validated edits, or revision-stamped snapshots (HTML plus FreeMind `.mm`). Explicit saves change only owned presentation sources — appearance, styles, region layouts — never plan structure or approvals. The human reacts to a stated plan and review revision; approval is recorded only in the plan.

**Where do review files live?** Under the consumer hub: editable sources in `<hub>/plans/<name>/review/src/`, disposable output in `public/`, immutable snapshots in `<hub>/reviews/<name>/<revision>/`, all linked from `.kami-design/workspace.md`.

## It's working if

Expected by contract:

- Every required destination has a stated reason tied to a goal, obligation, or requirement.
- Page types, page instances, and interaction states are distinguished.
- Journeys have observable success conditions and blocking states where relevant.
- The single typed block is present and readable by the plan-binding build.
- The human confirmed the structure before the file was written.
- The confirmation was presented as a read-only review of a stated revision: the whole page renders untampered, selection works, and the reaction was recorded as accepted, adjusted, or explicitly autonomous.
- The confirmation was presented as a review workspace of stated plan and review revisions: the org chart, page-type schematics, and journeys render; selection works; snapshots are immutable.
- Presentation saves changed only owned workspace sources; plan bytes and old snapshots are unchanged, and no save implied approval.
- Visual decisions remain outside the plan.

## Where it fits

- Precedes [Prototype](kami-design-prototype.md) for whole-website work.
- Can be used alone for structure-only requests.
- Hands application token work elsewhere; a plan does not authorize token adoption.
- Schema: [`templates/website-plan.md`](../../src/skills/kami-design-site-plan/templates/website-plan.md).
- Evidence and coverage guidance: [`references/planning-and-handoff.md`](../../src/skills/kami-design-site-plan/references/planning-and-handoff.md).

Installation and inventory: [root README](../../README.md#install-the-skills). Decision vocabulary: [GLOSSARY](../../GLOSSARY.md).
