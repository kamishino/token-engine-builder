# Output Structure

Load on every invocation, before selecting output paths or editing a consumer. This is the single guideline for consumer output location, naming, and handoff. Do not repeat its policy in other steps; reuse the Context map it produces.

## Context map (required before choosing files)

Inspect and state, in plain text or a table, before any writes:

- Requested job (review, explore, compare, build, or integrate) and delivery mode (reuse, sandbox, or integration).
- Distinct `projectRoot` and `outputRoot`, existing framework/router, component/style naming, package scripts, and workspace boundary. Default `outputRoot` is `projectRoot/prototype-workbench` only for a new vanilla sandbox; never append `prototype-workbench` twice when the existing root is already the workspace.
- Reference Site or supplied image/URL actually inspected; read-only reference build root and entry recorded separately from consumer output.
- Token owner and editable input versus compiled output; dashboard chrome, sandbox, and application as separate styling/source owners.
- Existing workbench/registry/routes/experiment store to preserve; exact paths/entry URLs to create or extend.

Re-check the Context map immediately before writes if the project, branch, or root changes, and against actual output before the final handoff. Do not make the human repeat file-provided facts.

## Decision order

Apply in this order, not as a universal folder generator:

1. A review-only task reads and reports; it does not create a workbench tree.
2. A suitable existing workbench/Storybook stays in place. Reuse its registry/routes, component filenames, and token compiler; show the role-to-existing-path mapping instead of adding a competing folder.
3. Existing React/Astro/Vue/etc. projects retain their framework route/module conventions (including PascalCase where already used). Atomic roles stay metadata; never move application components into forced `atoms/`/`molecules/` folders.
4. Only a new vanilla sandbox uses the default structure below, under consumer-owned `<consumer-root>/prototype-workbench/` (`examples/design-system/` in the packaged example). If that folder already contains relevant work, extend it. If unrelated ownership conflicts, write nothing there; establish the correct existing destination from project evidence or ask the user to choose a new root. Never overwrite it or silently create a sibling `-v2` tree.

## New vanilla default structure

```text
prototype-workbench/                 # consumer-owned root; package example uses examples/design-system/
  index.html                        # generated Developer Dashboard entry
  specimen.html                     # generated isolated component renderer entry
  preview.html                      # authored Applied Design System entry
  registry.js                       # shared definition/specimen metadata + URL adapters
  tokens.config.json                # editable sandbox token input
  components/
    button.js
    input.js
    badge.js
    search-field.js
    filter-toolbar.js
    page-header.js
    item-collection.js
    workspace-layout.js
  pages/
    foundations.js
    library-page.js
    item-detail.js
  styles/
    components.css
  build/
    tokens.css                      # actual compiler output; never hand-edited
  experiments/
    library-layout.json
  screenshots/
    workbench-desktop.webp
    workbench-mobile.webp
    preview-desktop.webp
    preview-mobile.webp
```

Conventions: new vanilla directories/files and stable IDs use kebab-case; exported functions/variables use camelCase; HTML entries use conventional `index`/`preview`/`specimen` roles. UI labels stay **Developer Dashboard**, **Applied Design System**, and **Specimen**. Separate reusable components from populated page compositions, editable token input from generated `build/`, and source from `screenshots/` evidence. Create no empty categories, helpers, or barrel files.

Only the package build materializes the two generated HTML entries (`index.html`, `specimen.html`) from canonical skill assets; do not hand-maintain another dashboard HTML copy. In consumer delivery, copy those built entries with the rest of the example into the chosen root.

## Final handoff (required in every final agent output)

Keep it brief but always give:

- **Open:** actual Developer Dashboard and Applied Design System URLs plus their entry paths, exact launch command, and whether the server is currently running. Do not pass a stopped smoke URL off as a live app.
- **Structure:** the actual relevant output tree (or changed existing paths), not a promised generic tree.
- **Edit:** the sources of truth for components/pages, registry, token input/generated CSS, and experiments.
- **Verified / Unverified:** actual evidence and missing prerequisites.
- **Source impact:** what was reused/changed, whether current app tokens/source stayed untouched, and promotion status. No implicit Git/deploy action.
