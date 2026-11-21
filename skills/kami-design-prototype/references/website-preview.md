# Website Preview

Read when the prototype is a multi-page website bound to a plan.

Multi-page websites for kami-design-prototype. This reference owns the page/route/state contract; the `kami-design-site-plan` skill owns structural planning, and [agent-authoring.md](agent-authoring.md) still owns component specimens.

## Contents

- When this applies
- Recording the plan in the workspace
- Stages
- Project wiring
- Page render contract
- Routes
- Developer overview
- Verify
- Boundaries

## When this applies

Use this route when the request is a whole website rather than one page, when a confirmed website plan exists, or when the workbench must show multiple navigable destinations and journey state.

If no confirmed plan exists, stop and reach `kami-design-site-plan` first. This reference never derives coverage from a screenshot; a confirmed plan is the structural authority.

A plan that cannot supply an entry page, a reason for each required destination, or a journey's success condition is not usable as confirmed structure. Ask for the missing decision, or send a scoped structural amendment back to `kami-design-site-plan`; never fill the gap with invented coverage.

The build reads the plan's typed `json` block, so page and journey facts exist once. A hand-maintained descriptor copy is an authoring error, not a fallback.

## Recording the plan in the workspace

Keep the canonical plan where the planner put it, normally `<consumer-project>/.kami-design/site-plan.md` (or `.kami-design/plans/<brief>.md` for unrelated briefs) and listed in `.kami-design/workspace.md`. Do not copy or rewrite it into the workspace, and never place it under `src/assets` — that directory is published. In the experiment's `reference-analysis.md` record:

- the intended-site baseline path, its structural status and `planRevision`;
- the plan this prototype actually binds, its path and `planRevision`, and its scoped approval evidence — the same file as the baseline unless a prototype plan was approved;
- the active style reference and whether the direction is proposed or accepted;
- the representative page IDs used for the style trial;
- human reactions and the pages they concern;
- what was actually verified, and the delivery record described in [workspace-and-preview.md](workspace-and-preview.md).

Take the bound plan's `planRevision` from the `bound site plan:` line that `workbench.mjs build --site-plan` prints. When a prototype plan is bound, copy the baseline's revision from that plan's `Baseline:` line. Never compute a revision by hand.

Style decisions live there, separate from structural approval. Rejecting a style never re-opens the plan: record the rejected direction with its reaction, keep its evidence rows marked as rejected rather than deleting them, and add the replacement as `proposed` until the human accepts it.

A website workspace imports `virtual:workbench-site-plan`, so every rebuild passes `--site-plan` with the recorded bound path. Compare both revisions before editing: a changed bound plan is a structural change to reconcile and confirm before structural authoring, while a changed baseline never silently rebases an independently approved prototype — bounded visual work may continue with the divergence disclosed in the record. A prototype plan is an approved snapshot, not a live copy of the baseline.

A style revision on an already-expanded overview keeps the `website-overview` stage and its built pages. Reviewing the new direction still starts from the representative set; do not delete destinations, demote the stage, or build a parallel site to compare looks.

## Stages

| Stage | Descriptor stage | Coverage expected |
| --- | --- | --- |
| Representative style trial | `style-trial` | The varied representative set from the plan; other destinations stay `planned` |
| Complete website overview | `website-overview` | Every required internal destination rendered, every agreed journey exerciseable |

Confirm the style interpretation before building the trial. Review the trial before expanding. One active candidate at a time: revise the same prototype instead of adding a variant switcher or duplicated site copies.

Structure discovered during design work is an amendment sent back to `kami-design-site-plan`, with the affected page and journey IDs. That skill edits the typed block after the human confirms the changed scope; the workbench then rebuilds. Never edit structure into the descriptor first and never rewrite the plan from this side.

## Project wiring

`src/project/index.ts` exports `website` alongside `mountCatalog(root)`. Build it from the plan metadata plus the browser-owned parts; from `src/project/components/site/` the runtime imports as `../../../components/website.js`:

```js
import sitePlan from 'virtual:workbench-site-plan';
import { bindWebsitePlan } from '../../../components/website.js';

const renderers = {
  home: mount(renderHome),
  listing: mount(renderListing),
  product: mount(renderProduct),
  cart: mount(renderCart),
  checkout: mount(renderCheckout),
  confirmation: mount(renderConfirmation),
  support: mount(renderSupport),
};

export const website = bindWebsitePlan(sitePlan, {
  stage: 'website-overview', // or 'style-trial'
  renderers,
  createState: () => ({ cart: [], order: null }),
});
```

- Title, entry, pages, flows and trial IDs come from the plan. The project supplies only stage, renderer functions and the state factory.
- A renderer key must name a page in the plan. An external boundary never has one.
- A style trial may omit renderers for non-entry pages; `website-overview` requires every required internal page and every internal flow destination.
- `stage` is implementation state, not an approval. Never infer acceptance from a stage, a passing build or a valid plan.

## Page render contract

```js
function renderListing(container, { state, params, navigate }) {
  // append the page markup to container
  return {
    destroy() {
      /* release owned listeners and nodes */
    },
  };
}
```

- `container` is a fresh element inside the existing Preview sandbox. Never replace the sandbox element itself; trial overrides live on it.
- `state` is created once per document load by `createState()` and shared by every page. Use it for journey data such as a cart. A refresh starts again; there is no persistence, storage or backend.
- `params` is a `URLSearchParams` from the route, e.g. `#/product?item=atlas-14`. The overview derives representative links from each page's `params` map in the plan, so a page never hardcodes its own default instance.
- `navigate(id, params)` changes route without a reload.
- Return a destroy handle for anything the page owns.

Internal links use the same route shape, so native `<a href="#/cart">` works and browser Back/Forward behave normally. Focus moves to the new page heading after in-page navigation.

## Routes

`preview.html#/page-id?key=value`. An empty fragment opens `entry`. An unknown, malformed, planned or external route renders an explicit unavailable state with a link back to the entry page; it never silently substitutes Home.

## Developer overview

In the catalog, website projects get a leading `Website overview` section before the project's own sections. It shows the stage, sitemap hierarchy, page inventory with type/requirement/reason/status, available-versus-required counts, required page types, external boundaries and journeys.

Statuses are `Available`, `Planned` and `External boundary`, derived from the descriptor — never from a claim. Availability is not journey verification, and neither is design acceptance.

Opening an available destination from the overview routes the existing Preview frame and switches the dashboard to Preview, so trials, preset and guide state stay live. Modified or new-tab clicks open the direct page in a new document, which starts a fresh journey session.

The overview is developer documentation. It never appears inside consumer Preview.

## Verify

- Structure confirmed before any style work; the bundle contains the plan's page IDs and no second hand-written inventory.
- The build was invoked with `--site-plan <path>`; a missing or malformed plan fails the build instead of producing a page-less or invented site, and the plan's narrative never appears in served output.
- Style trial: only representative destinations available; the rest visibly planned.
- Overview: every required internal destination available, every journey exerciseable, every external boundary named.
- Journeys: complete the confirmed flows, including their blocking empty and error states.
- Routing: direct page links, native navigation, Back/Forward, unknown routes and refresh reset behave as described.
- Trials and guides: Apply a color/typography trial, visit several pages and change preset; overrides persist, new regions are measured and no stale observers remain.
- Confirm that only the declared stage's coverage is available.
- Report coverage, exercised journeys and unverified limits. State confirmed structure, style-trial review, pages available and journeys exercised as separate facts; an available page is neither a verified journey nor an accepted design.

## Boundaries

No payment, authentication, order submission, analytics or durable storage. Prototype CTAs say they are simulated and that nothing was sent. Application token adoption still requires its own authorization through `kami-design-tokens`.
