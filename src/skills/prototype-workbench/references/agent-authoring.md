# Agent Authoring

The one reached recipe for turning a confirmed prompt into a workbench.
Scaffolding creates the foundation; the agent creates the requested content.
There is no runtime prompt flag and scaffolding never interprets the user's
design.

## Asset selection

| Asset | Use |
| ----- | --- |
| `assets/scaffold/` | The editable foundation copied into a workspace's `src/` by `scaffold`. Start here for every workbench. |
| `assets/examples/sample-library/` | A worked example of a sample component library (buttons, forms, cards, collections, page layouts). Copy or reference only when the prompt asks for a library specimen. |
| `assets/examples/booking/` | A worked example of a prompt-specific booking flow (date/slot selection, local confirmation, reset). Copy or reference when the prompt asks for that flow or a similar task flow. |
| `assets/templates/` (generated) | The prebuilt served output copied into a workspace's `public/`. Never edit, never author into it. |

Examples are source overlays (`components/`, `styles/`) applied into `src/`;
they never replace the scaffold shell controllers. If neither example matches
the prompt, author the project modules from scratch using the scaffold
contract below.

## Confirm before authoring

For a prompt-only request, extract the confirmed prompt into project
components, compositions, content/data, and interaction acceptance cases.
Propose the direction from the prompt, marking each proposed choice, and
**wait for the human's confirmation before authoring**. A supplied visual
reference additionally follows the reference-analysis flow
([reference-to-design-system.md](reference-to-design-system.md)).

For every requested component or composition, record one row in the same
inventory shape used for visual references:

| Responsibility | Variants | Dependencies | Implementation path | Specimen | Preview occurrence |
| -------------- | -------- | ------------ | ------------------- | -------- | ------------------ |
| What the type does | States/options | Tokens and other types | File under `src/components/` | Catalog section | Preview occurrence |

Label each cell's evidence as **proposed** (derived from the prompt) or
**confirmed** (approved by the human); never present a prompt-derived choice
as extracted evidence. Every promised interaction gets a concrete
input → visible-state acceptance check (for example: "select date X and slot
Y, confirm → confirmation shows X and Y; reset → initial state"). Plan the
checks before writing code.

Prompt-only inventory does not require unrelated controls (for example, do
not add password/radio specimens merely because a booking prompt uses one
form). Keep task-specific reference pointers conditional: reference analysis
only for supplied visual evidence; form/interaction guidance only when the
prompt includes forms or interactions.

## Foundation contract (do not break)

Author project content only through these scaffold exports and roots; never
edit shell controllers to add a project section.

- `mountFoundations(document)`: mounts foundation specimens (overview
  controls, micro-spacing) and returns `{ destroy() }`. Called once by the
  workbench composition before the project mount.
- `renderButton(container, variant = 'primary')`: renders one shared button
  (`primary`, `secondary`, `inverted`, `outlined`). Import it instead of
  duplicating button behavior.
- `createFormControl(options)`: builds a labeled native control with help
  and error wiring. Options: `id`, `label`, `type` (text, email, password,
  textarea, select, checkbox, radio), `help`, `required`, `disabled`,
  `readOnly`, `options`. The caller supplies a unique `id` and visible
  `label`.

Project entry modules:

- `src/components/project.js` exports `mountCatalog(root)` and
  `renderPreview(root)`, both receiving an `HTMLElement` (respectively
  `#project-catalog` and `#preview-root`) and returning `{ destroy() }` to
  release owned nodes and listeners.
- Project components live in `src/components/` and are imported by
  `project.js` so catalog specimens and Preview share the same
  implementation. `styles/project.css` (imported last) holds
  prompt-specific rules scoped to `.sandbox`; tokens stay under
  `src/tokens/`.
- Each catalog section is a direct-child
  `section[id][data-catalog-section][aria-labelledby]` of `#project-catalog`
  whose referenced heading exists inside it with nonempty text. Empty
  inventory produces no project navigation links.

Measured specimen spacing: beside applicable Atomic specimens, append spacing
evidence from the scaffold helper with declared bindings taken from actual
authored CSS for each measured property or sibling relationship. Micro shows
internal relationships; macro shows page/region composition. Foundations
examples alone do not satisfy catalog-spacing evidence; evidence never counts
as an extra Atomic type and never appears in Preview. The helper contract
includes the optional declared token name, measured/declared values, and
`Matches declared value`/`Differs from declared value`/`Unmapped`/`Unavailable`
status.

Changing a generated ramp anchor means regenerating the whole stored family with the same recorded calculator policy before rebuild; the authoritative recipe is in [trials-and-feedback.md](trials-and-feedback.md). Subsets (5/9/11) are views over the same stored steps, never regeneration triggers.

Developer-facing headings, navigation labels, and explanatory prose default to
English regardless of specimen or Preview language. Label the content language
explicitly (`lang`) where content is non-English; never translate the
requested content language to match the catalog.

Required foundation DOM/token hooks stay intact: foundation sections and
readout IDs (typography specimens, `#spacing-scale-rows`, overview and grid
controls), typography roles, the 1..64 spacing scale, inspector semantic
roles, and the overview brand/neutral/success families. Changing required
token values or aliases to the confirmed direction is expected; deleting
inspector-required foundation roles is not. Scaffold titles, iframe title,
and intro copy are neutral; the agent may edit project titles and
descriptive prose in `src/index.html`/`src/preview.html` while preserving
shell roots and controllers.

## Build, serve, verify

1. Author `project.js`, project modules, `styles/project.css`, and tokens
   under `src/tokens/`. Adjust project titles in `src/*.html`.
2. Rebuild into `public/` (see [build-and-tokens.md](build-and-tokens.md));
   source edits are not visible until a rebuild succeeds. Serve `public/`,
   never the workspace root.
3. Exercise each promised interaction in the catalog and in Preview at
   desktop and mobile widths, plus the acceptance checks from the inventory.
   Report uncovered inventory before any completion claim.
4. Never claim design acceptance from a functional pass; mechanics passing
   is not the human's visual review.
