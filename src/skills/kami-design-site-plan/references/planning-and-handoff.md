# Planning and Handoff

Read when deriving a plan and before handing a confirmed plan to kami-design-prototype.

Domain prompts, evidence discipline and the handoff to kami-design-prototype. The template in [../templates/website-plan.md](../templates/website-plan.md) owns the document schema; this reference owns how to fill it defensibly.

## Domain prompts

Use these as questions and candidates, never as mandatory scope. Required pages must still be justified by a confirmed goal or obligation.

| Site kind | Journeys usually worth asking about | Destinations often worth proposing | Common scope errors |
| --- | --- | --- | --- |
| Commerce | Discover → compare → evaluate → select → purchase; support after purchase | Landing, listing, product detail, side-by-side comparison, warranty or pre-purchase information, cart, checkout step, confirmation, returns/support | Treating every collection or product URL as a new design; assuming checkout is ownable; adding an account or blog "because shops have one" |
| Booking or service | Choose service → choose slot → confirm → manage | Landing, service list, service detail, scheduling, confirmation, cancellation/contact | Hiding failure states (no availability, invalid date); treating a calendar widget as a page |
| Content or publication | Find → read → follow up; subscribe or contact | Home, index, article, author or section, contact or subscribe | Counting articles as page types; adding category pages with no navigation purpose |
| Marketing or product site | Understand the offer → evaluate proof → convert | Home, product or feature detail, pricing, proof/case studies, contact or signup | Importing pages from a competitor's navigation without a goal |
| Documentation | Locate → read → succeed with the task | Landing, getting started, task pages, reference, troubleshooting | Modelling an entire doc tree as bespoke designs instead of one page type with instances |

Always ask what success looks like. "A user can buy a product" needs a confirmation step; "a user can find the opening hours" may need only one page. A stated pre-purchase question — warranty, compatibility, delivery time — usually needs an answer it can reach before checkout, not only a policy page after purchase.

## Evidence discipline

Use the four evidence labels defined in `templates/design-workspace/entry.md`: `observed`, `estimated`, `proposed` and `unknown`.

Rules:

- A URL reference proves destinations you actually inspected, not the completeness of its sitemap.
- A screenshot proves visible regions and layout. It cannot prove hidden routes, accounts, checkout behaviour, legal pages or mobile behaviour.
- A theme demo or template gallery proves that a pattern exists, not that this project needs it.
- A supplied plan overrides inference until the human changes it.
- Keep provenance and approval separate: approval records a decision, and never converts an estimate into an observation.

## Telling types, instances and states apart

Distinguish page types from page instances and from interaction states: many product or article URLs are instances of one type. A cart may be a drawer, a step or a page; decide from the journey, then name it precisely. Separate `internal` destinations from `external boundary` steps the prototype cannot own, such as real payment, authentication or delivery tracking.

The representative set should vary in composition, content density and controls. Add alternate and error states where their absence would hide an uncompletable task; do not enumerate state combinations.

## Coverage test

Before confirming, check the plan against these questions:

- Can every confirmed journey be completed using only the required internal destinations, with external boundaries clearly marked?
- Does every required destination name the goal or obligation it serves?
- Are page types separated from instances, and interaction states from both?
- Would a missing empty or error state leave a confirmed journey uncompletable or misleading?
- Is anything in the plan present only because a reference site has it?
- Are open decisions that change coverage still open, rather than silently resolved?

If a required destination cannot be justified, remove it or mark it as a proposal awaiting confirmation.

## Typed structure block

The plan carries exactly one fenced `json` block. It owns the facts an implementation reads; prose explains and records approval, and never restates the inventory.

The field table and document skeleton live in [`../templates/website-plan.md`](../templates/website-plan.md); that template is the schema authority. Do not restate or extend the field list here.

Build validation refuses malformed JSON, more than one block, duplicate or malformed IDs, unknown or cyclic parents, unknown flow or trial pages, an unusable entry, and any code-like field. Report those errors against the plan path rather than working around them in the prototype.

## Handoff to kami-design-prototype

The confirmed plan is the structural authority. Hand off with a design-handoff entry shaped by the packaged `templates/design-workspace/handoff.md` resource, and include:

- The plan path, its revision as printed by `sitemap-review.mjs inspect`, and the structural approval evidence.
- Required page IDs grouped by type, with ownership.
- The representative set for the first style trial.
- Each journey's success condition and blocking states.
- Open decisions that affect what may be built.

Separate the intended-site authority from what the prototype actually binds. A prototype that needs different destinations than the intended site gets its own approved plan under `.kami-design/plans/prototypes/`, with the same typed block and `Scope: prototype-only`, `Baseline: <path> @ <planRevision>` and `Prototype: <path>` metadata. Its handoff names both the baseline revision and the prototype plan revision, because a bundle built from the right path but the wrong revision is still the wrong structure. Do not amend the intended-site plan to describe sandbox pages, and do not treat a prototype plan as an adoption decision.

A prototype plan is an independent approved snapshot: preserve retained page IDs, make additions and omissions explicit, and never synchronize it automatically with later baseline edits. When the baseline moves, the prototype does not silently rebase; reconcile or re-confirm deliberately.

Work that changes no destination or journey — typography, layout, component variants, in-page regions, demo content policies and local state — belongs in the experiment's `reference-analysis.md`, not in either plan.

The workbench reads the plan, owns visual composition, renderers and sandbox tokens, and records style reactions in that experiment's `reference-analysis.md`, so rejecting a style never discards the structure.

A structural amendment returns here in the other direction: the workbench proposes the affected page or journey IDs, this skill updates the typed block after the human confirms the changed scope, and the workbench rebuilds. Never ask the workbench to edit the plan directly, and never ask it to rediscover coverage from a screenshot when a confirmed plan exists. Never hand off a plan whose structural approval is missing; finish confirmation first.
