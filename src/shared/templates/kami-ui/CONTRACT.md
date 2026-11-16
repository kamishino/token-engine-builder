# Kami presentation contract

One shared authored presentation for the ecosystem's tool surfaces and
consumer starting points. Basecoat 1.1.0 supplies generic widget mechanics;
this layer supplies Kami anatomy, scaffold patterns and token bindings.
Skill scripts own their data, saves and workflow outcomes.

## What lives here

- `vendor/basecoat-1.1.0/` — pinned upstream bytes plus `integrity.json`
  (source URL, version, SHA-256 per file). Missing/unreadable/hash-mismatched
  resources fail package publication. Normal builds never fetch the network.
- `components.html` — inert native `<template>` elements. No business
  behavior, no sample brand, no automatic side effects.
- `presentation.css` — shared anatomy/default states under `.kami-ui` and
  `.sandbox[data-kami-ui]`. Consumes owner-local `--kami-ui-*` roles; it
  never invents token values.
- `dom.js` — `createUiButton` / `createUiField` factories that clone
  templates and bind caller data. No handlers, validation or workflow state.
- `CONTRACT.md` (this file) — responsibilities and ownership, not a skill.

## Allowed roots and hooks

- Tool surfaces render under `.kami-ui`; consumer roots use
  `.sandbox[data-kami-ui]`. Owner-local bridges map compiled DTCG tokens
  onto `--kami-ui-*` roles on the same root.
- Binding hooks are `data-ui-part` names (`label`, `control`, `help`,
  `error`, `choices`, `title`, `body`, `actions`, `message`, `tab`,
  `panel`) and template IDs (`kami-ui-*`). They are binding hooks, not
  styling selectors.
- Basecoat owns tab keyboard/focus/panel visibility and sidebar
  open/close/inert behavior. Call `window.basecoat.initAll()` after
  inserting new component roots; never force-reinitialize the whole
  interface on input.

## Ownership

- One authored source: `src/shared/templates/kami-ui/`. Packaged copies in
  skills and staged consumer snapshots are distribution, never independent
  editable masters.
- Consumers author project HTML/token sources; generated bundles are output.
- Skin-only changes never require script edits. A genuinely new interaction
  belongs to the owning skill/project script, not the shared layer.
