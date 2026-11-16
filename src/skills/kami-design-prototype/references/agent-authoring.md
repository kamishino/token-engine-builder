# Agent Authoring

The one reached recipe for turning a confirmed prompt into a workbench. Scaffolding creates the foundation; the agent creates the requested content. There is no runtime prompt flag and scaffolding never interprets the user's design.

## Asset selection

| Asset | Use |
| --- | --- |
| `assets/scaffold/` | The editable foundation copied into a workspace's `src/` by `scaffold`. Start here for every workbench. |
| `assets/examples/sample-library/` | A worked example of a sample component library (buttons, forms, cards, collections, page layouts). Copy or reference only when the prompt asks for a library specimen. |
| `assets/examples/booking/` | A worked example of a prompt-specific booking flow (date/slot selection, local confirmation, reset). Copy or reference when the prompt asks for that flow or a similar task flow. |
| `assets/examples/electronics-store/` | A worked example of a whole website: a typed sample plan at its root, pages bound through `bindWebsitePlan`, and local cart/checkout state. Copy or reference when the request is a multi-page site rather than one page. Its plan is a standalone sample; a real project uses the hub's confirmed plan. |
| `templates/design-workspace/` | Shared workspace index and handoff templates, packaged from one authored source. These are protocol references, not workbench source or served output. |
| `assets/templates/` (generated) | The prebuilt served output copied into a workspace's `public/`. Never edit, never author into it. |

Examples are source overlays (`components/`, `styles/`) applied into `src/`; they never replace the scaffold shell controllers. If neither example matches the prompt, author the project modules from scratch using the scaffold contract below.

## Confirm before authoring

For a prompt-only request, extract the confirmed prompt into project components, compositions, content/data, and interaction acceptance cases. Propose the direction from the prompt, marking each proposed choice, and **wait for the human's confirmation before authoring**. A supplied visual reference additionally follows the reference-analysis flow ([reference-to-design-system.md](reference-to-design-system.md)).

This reference owns the record: both routes place their inventory in the workspace-root `reference-analysis.md`. One row per reusable type, using the same nine columns — the visual-reference flow adds its measurement ledger beside it, not a second inventory:

| Region/type | Atomic level | Responsibility | Variants | Evidence | Depends on | Path | Specimen | Preview occurrence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Where it appears | Atom…Pages | What it does | States/options | observed·estimated·proposed·unknown | Tokens and other types | File under `src/components/` | Catalog section | Where the page uses it |

Keep two axes apart: **provenance** (`observed`, `estimated`, `proposed`, `unknown`) records how you know something, while a recorded human confirmation is a separate fact about approval. Approval never promotes an estimate to an observation, and a prompt-derived choice is never presented as extracted evidence.

Every promised interaction gets a concrete input → visible-state acceptance check (for example: "select date X and slot Y, confirm → confirmation shows X and Y; reset → initial state"). Plan the checks before writing code.

Project coverage follows that inventory. Do not add unrelated controls (for example, do not add password/radio specimens merely because a booking prompt uses one form), and do not omit a responsibility the confirmed inventory lists. Keep task-specific reference pointers conditional: reference analysis only for supplied visual evidence; form/interaction guidance only when the prompt includes forms or interactions.

## Foundation contract (do not break)

Author project content only through these scaffold exports and roots; never edit shell controllers to add a project section.

- `mountFoundations(document)`: mounts foundation specimens (overview controls, micro-spacing) and returns `{ destroy() }`. Called once by the workbench composition before the project mount.
- `renderButton(container, variant = 'primary')`: renders the shipped Save/Saved toggle specimen (`primary`, `secondary`, `inverted`, `outlined`). It is a fixed demonstration of the shared button styles, not a configurable call to action: reuse it when that label and toggle suit the prompt. When the prompt needs different wording or behavior in one place, author that action once in a project module — a `<button>` carrying the shared `.sample-button` and variant classes — and share it between catalog and Preview. Wording that is specific to a project belongs there, not in the foundation demonstration, so leave `foundations.js` and the other scaffold components as shipped.
- `createFormControl(options)`: builds a labeled native control with help and error wiring. Options: `id`, `label`, `type` (text, email, password, textarea, select, checkbox, radio), `help`, `required`, `disabled`, `readOnly`, `options`. The caller supplies a unique `id` and visible `label`.
- Form and interaction contract for prompt-only work: reuse native controls, give every control a visible label plus the help/required/error/focus/disabled/readonly states it provides, keep IDs unique, validate fields locally, and make functional-looking controls actually respond. Submission is local-only and states that nothing was sent. Read `reference-to-design-system.md` §4 when a supplied reference also needs decoding; it is not required for a prompt-only form.

Project entry modules:

- `src/components/project.js` exports `mountCatalog(root)` and one preview mode: either `renderPreview(root)` for a single page, or `website` for a multi-page site. Both receive an `HTMLElement` (respectively `#project-catalog` and `#preview-root`) and return `{ destroy() }` to release owned nodes and listeners. Use `website` when a confirmed website plan defines multiple destinations: import `virtual:workbench-site-plan`, supply renderers through `bindWebsitePlan`, and rebuild with `--site-plan <path>`. Its contract lives in [website-preview.md](website-preview.md). A website project does not also need `renderPreview`, and it never restates page facts the plan already owns.
- Project components live in `src/components/` and are imported by `project.js` so catalog specimens and Preview share the same implementation. `styles/project.css` (imported last) holds prompt-specific rules scoped to `.sandbox`; tokens stay under `src/tokens/`.
- Each catalog section is a direct-child `section[id][data-catalog-section][aria-labelledby]` of `#project-catalog` whose referenced heading exists inside it with nonempty text. Empty inventory produces no project navigation links.

### Measured specimen spacing

The scaffold ships `components/spacing-evidence.js`; the overlay copies it beside your project modules, so import it by relative path:

```js
import { appendSpacingEvidence } from './spacing-evidence.js';

appendSpacingEvidence(host, 'micro', [
  {
    label: 'Button padding',
    target: '.sample-button',
    property: 'padding-block-start',
    token: '--sandbox-component-button-padding-block',
  },
  {
    label: 'Icon to label',
    from: '.sample-button > svg',
    to: '.sample-button > span',
    token: '--sandbox-semantic-micro-icon-gap',
  },
]);
```

- `appendSpacingEvidence(specimen, kind, rows)` appends one evidence block to the specimen element; `kind` is `'micro'` (internal relationships) or `'macro'` (page/region composition). Rows are either `{label, target, property, token?}` — measure one CSS property, the token is read on that target — or `{label, from, to, token?}` — measure the vertical box gap between two **siblings**, and the token is read on their common parent where the gap is authored.
- `refreshSpacingEvidence(root)` re-measures the evidence under `root`. The inspector already calls it on refresh, resize and trial Apply/Reset, so do not add your own observer, and do not call it from a project module.
- Selectors are scoped to the specimen. Lengths may be zero, `px` or `rem` (resolved against the document root font size). Status is `Matches declared value` within 0.5px, `Differs from declared value` otherwise, `Unmapped` when no token was given, and `Unavailable: <reason>` for a missing target, a non-length token, a broken selector, a hidden element or a non-sibling relationship.
- A matching number is not proof of provenance: the binding you declare is the claim, so read it from the authored CSS you actually wrote. Keep the block outside the measured component's own layout.
- Add evidence only where a relationship actually exists, and describe it as the relationship it measures. A gap is only evidence once the composition forms it: children of the shared `.page-grid-layout` default to spanning all tracks, so give a collection explicit spans before documenting its column gap. Micro and macro are relationship types, not exclusive Atomic levels, and evidence is documentation — never an extra Atomic type and never shown in Preview. Foundations examples alone do not satisfy this.

Changing a generated ramp anchor means regenerating the whole stored family with the same recorded calculator policy before rebuild; the authoritative recipe is in [trials-and-feedback.md](trials-and-feedback.md). Subsets (5/9/11) are views over the same stored steps, never regeneration triggers.

Developer-facing headings, navigation labels, and explanatory prose default to English regardless of specimen or Preview language. Label the content language explicitly (`lang`) where content is non-English; never translate the requested content language to match the catalog.

Required foundation DOM/token hooks stay intact: foundation sections and readout IDs (typography specimens, `#spacing-scale-rows`, overview and grid controls), typography roles, the 1..64 spacing scale, inspector semantic roles, and the overview brand/neutral/success families. Changing required token values or aliases to the confirmed direction is expected; deleting inspector-required foundation roles is not. Scaffold titles, iframe title, and intro copy are neutral; the agent may edit project titles and descriptive prose in `src/index.html`/`src/preview.html` while preserving shell roots and controllers.

## Build, serve, verify

1. Author `project.js`, project modules, `styles/project.css`, and tokens under `src/tokens/`. Adjust project titles in `src/*.html`.
2. Rebuild into `public/` (see [build-and-tokens.md](build-and-tokens.md)); source edits are not visible until a rebuild succeeds. Serve `public/`, never the workspace root.
3. Exercise each promised interaction in the catalog and in Preview at desktop and mobile widths, plus the acceptance checks from the inventory. Report uncovered inventory before any completion claim.
4. Never claim design acceptance from a functional pass; mechanics passing is not the human's visual review.
