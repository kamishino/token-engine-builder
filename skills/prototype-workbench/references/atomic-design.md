# Atomic Design

Load this when classifying components, writing definitions, or deciding what level a specimen tests.

## Five non-linear levels

Atomic Design is a mental model, not a folder structure or waterfall:

1. **Atoms** — indivisible UI elements (label, input, button, text, media) that cannot be split further without losing function.
2. **Molecules** — simple groups of atoms carrying out one recognizable task (e.g. a search form).
3. **Organisms** — distinct sections composed of molecules/atoms (e.g. a product grid, site header).
4. **Templates** — page-level arrangements with placeholder or variable-length content that expose structural constraints.
5. **Pages** — specific instances of templates populated with representative real content; pages feed learning back into lower levels.

**Foundations/tokens** (color, type, spacing) are documented separately from atoms — not a sixth level. **Flows** connect pages — also not a level. Level is determined by role and composition, not DOM-node count. Do not rename project folders to enforce the taxonomy and do not treat atoms → molecules → organisms as a strict dependency waterfall; any level may be explored first if the design question demands it.

## Definition vs instance

A **definition** is reusable metadata: stable ID, human label, atomic level (where applicable), purpose, actual source path/anchor, props/inputs, slots, supported interaction states, token bindings, nested definitions/composition dependencies, and links to real render routes and specimens. One metadata source feeds catalog, docs, controls, and render links — never a disconnected documentation copy.

An **instance** is one rendered occurrence on a page. Instance-level diagnostics are optional and must not be confused with definitions. Omit an instance inspector unless the project has real instance identity and a diagnostic use case; never ship an inert inspector button or empty mandatory panel.

## Specimens

Each specimen names its definition ID, links the real shared implementation route, uses deterministic representative content or a named fixture, and declares its state, variant, theme, and viewport conditions. Only supported controls appear; unsupported controls are absent or disabled with an explanation. A specimen renders actual component code — never a CSS approximation.
