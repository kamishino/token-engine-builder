# Agent Authoring

Read when building a new prototype, before generating any content.

The one reached recipe for turning a confirmed prompt into a workbench. Scaffolding creates the foundation; the agent creates the requested content. There is no runtime prompt flag and scaffolding never interprets the user's design.

## Contents

- Asset selection
- Confirm before authoring
- Foundation contract (do not break)
- Find the file that owns a specimen
- Project inputs the shell reads
- Authoring rules
- Build, serve, verify

## Asset selection

| Asset | Use |
| --- | --- |
| `assets/scaffold/` | The editable foundation copied into a workspace's `src/` by `scaffold`. Start here for every workbench. |
| `assets/examples/sample-library/` | A worked example of a sample component library (buttons, forms, cards, collections, page layouts). Copy or reference only when the prompt asks for a library specimen. |
| `assets/examples/booking/` | A worked example of a prompt-specific booking flow (date/slot selection, local confirmation, reset). Copy or reference when the prompt asks for that flow or a similar task flow. |
| `assets/examples/electronics-store/` | A worked example of a whole website: a typed sample plan at its root, pages bound through `bindWebsitePlan`, and local cart/checkout state. Copy or reference when the request is a multi-page site rather than one page. Its plan is a standalone sample; a real project uses the hub's confirmed plan. |
| `templates/design-workspace/` | Shared workspace index and handoff templates, packaged from one authored source. These are protocol references, not workbench source or served output. |
| `assets/templates/` (generated) | The prebuilt served output copied into a workspace's `public/`. Never edit, never author into it. |

Examples are source overlays applied into the workspace's `src/project/`; they never replace the scaffold shell controllers. If neither example matches the prompt, author the project modules from scratch using the scaffold contract below.

## Confirm before authoring

For a prompt-only request, extract the confirmed prompt into project components, compositions, content/data, and interaction acceptance cases. Propose the direction from the prompt, marking each proposed choice, and **wait for the human's confirmation before authoring**. A supplied visual reference additionally follows the reference-analysis flow ([reference-to-design-system.md](reference-to-design-system.md)).

Record the Preview audience with that direction: local design review, or a client-facing Preview. One consumer Preview shows one chosen composition and the agreed controls — alternative and future specimens stay available in the local Design System rather than beside the consumer page. For a client Preview, omit future badges, layout comparison switches and repetitive SAMPLE or developer captions from the composed page, keeping accessible labels, validation and truthful local-only/no-send outcomes where an action could otherwise imply a real transaction. Fixture provenance and asset limitations move into `reference-analysis.md`; do not add per-component audience conditionals or maintain a second internal build.

This reference owns the record: both routes place their inventory in the workspace-root `reference-analysis.md`. One row per reusable type, using the same nine columns — the visual-reference flow adds its measurement ledger beside it, not a second inventory:

| Region/type | Atomic level | Responsibility | Variants | Evidence | Depends on | Path | Specimen | Preview occurrence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Where it appears | Atom…Pages | What it does | States/options | observed·estimated·proposed·unknown | Tokens and other types | File under `src/project/components/` | Catalog section | Where the page uses it |

Keep two axes apart: **provenance** (`observed`, `estimated`, `proposed`, `unknown`) records how you know something, while a recorded human confirmation is a separate fact about approval. Approval never promotes an estimate to an observation, and a prompt-derived choice is never presented as extracted evidence.

Every promised interaction gets a concrete input → visible-state acceptance check (for example: "select date X and slot Y, confirm → confirmation shows X and Y; reset → initial state"). Plan the checks before writing code.

Project coverage follows that inventory. Do not add unrelated controls (for example, do not add password/radio specimens merely because a booking prompt uses one form), and do not omit a responsibility the confirmed inventory lists. Keep task-specific reference pointers conditional: reference analysis only for supplied visual evidence; form/interaction guidance only when the prompt includes forms or interactions.

## Foundation contract (do not break)

Author project content only through these scaffold exports and roots; never edit shell controllers to add a project section.

- `ui/` (`components.html`, `presentation.css`, `dom.js`, `vendor/basecoat-1.1.0/`): the shared Kami presentation shipped inside this workspace. Basecoat supplies generic widget mechanics (runtime, Tabs, Sidebar) from pinned local files; `presentation.css` supplies consistent anatomy/states through `--kami-ui-*` roles mapped by `styles/ui-bindings.css`; `dom.js` clones inert templates and binds caller data. Never edit `ui/vendor/`, never load Basecoat from a CDN, and never restyle tool chrome from project CSS.
- `createUiButton(doc, { label, variant = 'primary', type = 'button' })`: returns a native button from the shared template. Variants: `primary`, `secondary`, `inverted`, `outlined`, `ghost`, `danger`. It attaches no click behavior — bind the action in the project module.
- `createUiField(doc, options)`: returns `{ element, control, help, error }` for a labeled native control with help/error wiring. Options: `id`, `label`, `type` (text, email, password, number, file, textarea, select, checkbox, radio), `help`, `required`, `disabled`, `readOnly`, `options`, and `value`/`min`/`max`/`step`/`accept` where they apply. The caller supplies a unique `id` and visible `label`. `control` is the fieldset for a radio group.
- `renderButtonSpecimen(container, variant = 'primary')`: the shipped Save/Saved toggle used only by the foundations overview. It is a fixed demonstration, not a reusable action: author project actions with `createUiButton` and bind their own wording and behavior once, shared between catalog and Preview.
- `mountFoundations(document)`: mounts foundations specimens (overview controls, micro-spacing) and returns `{ destroy() }`. Called once by the workbench composition before the project mount.
- Form and interaction contract for prompt-only work: reuse native controls, give every control a visible label plus the help/required/error/focus/disabled/readonly states it provides, keep IDs unique, validate fields locally, and make functional-looking controls actually respond. Submission is local-only and states that nothing was sent. Read `reference-to-design-system.md` §4 when a supplied reference also needs decoding; it is not required for a prompt-only form.

Project entry modules:

- `src/project/index.ts` exports `mountCatalog(root)` and one preview mode: either `renderPreview(root)` for a single page, or `website` for a multi-page site. Both receive an `HTMLElement` (respectively `#project-catalog` and `#preview-root`) and return `{ destroy() }` to release owned nodes and listeners. Use `website` when a confirmed website plan defines multiple destinations: import `virtual:workbench-site-plan`, supply renderers through `bindWebsitePlan`, and rebuild with `--site-plan <path>`. Its contract lives in [website-preview.md](website-preview.md). A website project does not also need `renderPreview`, and it never restates page facts the plan already owns.
- `src/project/pages/foundation.html` holds the neutral starter markup; the project entry clones it and binds data. Move real project composition into project-owned templates/modules after the direction is confirmed.
- Project components live in `src/project/components/<name>/` and are imported by `src/project/index.ts` so catalog specimens and Preview share the same implementation. `src/project/styles.css` (imported last by `styles/main.css`) aggregates component and page CSS scoped to `.sandbox`; tokens stay under `src/tokens/`. The authoring recipe lives in [native-components.md](native-components.md).
- Each catalog section is a direct-child `section[id][data-catalog-section][aria-labelledby]` of `#project-catalog` whose referenced heading exists inside it with nonempty text. Empty inventory produces no project navigation links.
- Each project section also carries `data-project-source` in its specimens module: the workspace-relative file to open first for what the section shows, for example `section.dataset.projectSource = 'src/project/components/booking/booking.ts'`. It is the file to open first, not proof that Preview uses it, and not necessarily the module that mounted the catalog. Point at the project implementation; point at the specimens or composition file when the section is a catalog-only demo. The catalog renders it as a closed **Project source** disclosure under the heading; the consumer Preview never shows it. Sections without a valid `src/project/…` path simply render none.

### Find the file that owns a specimen

Read the section's `data-project-source` in the authored specimens module, or expand **Project source** in the catalog. Open that path relative to the workspace and confirm where the implementation is consumed before editing: a shared component edits once for catalog and Preview, while a catalog-only demo changes only its own specimen. An older workspace without the attribute: follow `src/project/catalog/catalog.ts` to the imported specimens module and then its implementation. Never edit `src/components/`, `src/ui/` or `public/` to change how a section looks, and never rewrite a workspace just to add pointers.

### Measured specimen spacing

The scaffold ships `src/components/spacing-evidence.js`. From a component's specimens file, import it by relative path:

```js
import { appendSpacingEvidence } from '../../../components/spacing-evidence.js';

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

## Project inputs the shell reads

Never edit a shell file to add an icon, a font or a font link. The shell reads these from two project-owned files; create each only when the project needs it.

- **Fonts** — `src/project/workbench.json`. `fonts.links` lists the stylesheet URLs for the project's font families; the build writes them into both documents. `fonts.trials` lists the pairings the Typography trial offers, each with `id`, `name`, `headline`, `display`, `body`, `recommended` and `note`; exactly one is `recommended`. When the file is absent the shell's default pairings apply. An invalid file fails the build and names the field.
- **Icons** — `src/project/icons.ts` exports `icons`, an object mapping a kebab-case name to SVG inner markup for a 24×24 viewBox. The names join the shell's set, so `createIcon('<name>')` works for both; a name the shell already defines is refused when the page loads. Record the source and licence of every project icon in `src/project/icons-LICENSE.txt`; leave `src/assets/icons/LICENSE.txt` as shipped.

Project code may import exactly two shell modules: `createIcon` from `src/components/icons.js` and `appendSpacingEvidence` from `src/components/spacing-evidence.js`, each by a path relative to the importing file. Everything else under `src/components/`, `src/styles/`, `src/ui/` and `src/tokens/shell/` is shell-owned.

## Authoring rules

- The shipped foundation is already usable: the neutral starter in `src/project/pages/foundation.html` and the shared `src/ui/` snapshot (native templates, presentation CSS, `createUiButton`/`createUiField`, pinned Basecoat) work without a build of your own UI code. Confirm that baseline works, then author the requested design on top.
- Refining the consumer look is expected after the direction is agreed. Keep it inside project-owned templates, styles and DTCG values; a genuinely new interaction belongs in the owning project module.
- Preserve suitable existing conventions; the starter is an example, not a required framework.
- Co-locate each component's TypeScript, template and CSS, and keep approximate values marked as estimates in `reference-analysis.md`.
- Put each component's catalog specimens in `<name>.specimens.ts` beside the component, exporting `mount<Name>Specimens(doc)` that returns its catalog sections. Compose the catalog in `src/project/catalog/catalog.ts` by importing each specimens file in catalog order; `src/project/index.ts` only re-exports `mountCatalog` and defines the Preview. The starter's `foundation-demo` component shows the shape.
- Specimen evidence is measured on real components: micro validates internal relationships and macro validates page/region composition, never foundations examples alone.
- For a prompt-only request, the component inventory and the form/interaction contract come from this file; when a visual reference is supplied, its foundation, Forms/interaction, token-ownership and later-adoption guidance come from reference-to-design-system.md.

## Build, serve, verify

1. Author `src/project/index.ts`, project modules, `src/project/styles.css`, and tokens under `src/tokens/`. Adjust project titles in `src/*.html`.
2. Rebuild into `public/` (see [build-and-tokens.md](build-and-tokens.md)); source edits are not visible until a rebuild succeeds. Serve `public/`, never the workspace root.
3. Exercise each promised interaction in the catalog and in Preview at desktop and mobile widths, plus the acceptance checks from the inventory. Report uncovered inventory before any completion claim.
4. Never claim design acceptance from a functional pass; mechanics passing is not the human's visual review.
