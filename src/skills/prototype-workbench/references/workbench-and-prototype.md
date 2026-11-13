# Workbench and Prototype

Load this when building or extending the Developer Design System Workbench, specimen previews, or the Applied Prototype.

## Workbench shell

Provide a searchable catalog of real definitions linked to specimens; a definition page showing purpose, props/inputs, slots, states, token bindings, composition dependencies, and actual source path/anchor; declared controls for variant, state, theme, fixture, and viewport; side-by-side comparison; and Applied Prototype links opening the same component/composition in a representative page/flow. All catalog, docs, controls, and links derive from one metadata source (the registry contract below) — no disconnected documentation copy.

Build the new native shell from the packaged `assets/workbench-shell.html` (Basecoat + Lucide, pinned profile) with `assets/specimen-preview.html` as the isolated preview document. Rows/labels carry ≥44px targets without enlarging glyphs. If a CDN asset fails, show `Shell library unavailable`, disable dependency-requiring controls, and keep a working Retry outside the disabled region that reloads the same pinned resources — never substitute a library or latest version.

**Component-first, preview-first order:** compact page header; catalog sidebar (desktop) / Components disclosure (narrow); selected definition title (`#doc-title`) and purpose start the main content; compact primary controls (specimen + baseline/candidate selects, Fit, Open Applied Prototype, read-only current conditions); both comparison figures, never inside a closed disclosure; then closed `details` disclosures for Conditions, Definition details, and Experiment (provenance/transfer last inside Experiment). Summary hit regions are ≥44px; native `details` own keyboard behaviour with no custom disclosure framework.

**Neutral shell heading roles (scoped workspace CSS only):** `.wb-page-title` 1.75rem/2.25rem weight 600; `.wb-selected-title` on the selected title 1.5rem/2rem weight 600; `.wb-panel-title` on a `Compare variants` h3 above the figures 1.125rem/1.5rem weight 600 (the selected component remains the h2); disclosure summaries/subsection labels 1rem/1.5rem weight 600; `.wb-metadata` 0.875rem/1.25rem ordinary weight with inherited colours. Use a 4px-derived rhythm (8/12/16/24px gaps). These are neutral shell layout/type roles only — no project tokens, fonts, or brand identity in the shell (see isolation-and-tokens.md).

## Specimen preview

The preview loads only actual emitted token/component resources, applies the declared supported selection, calls the real renderer adapter (`mountSpecimen`), and shows render/resource errors explicitly. It imports no shell UI library or workspace styling. `mountSpecimen` loads its document-local component stylesheet (`components.css`, resolved against the registry module URL and awaited before any DOM mounts, including the empty state) into the container's own document, so the preview gets equivalent loaded component + token styling to the applied page — shared code plus equivalent loaded styling under identical selection and numeric viewport is the thin-slice completion criterion; a merely mounted DOM node or a variant class string is not styled fidelity. The shell document itself never loads project token/component stylesheets merely by importing the registry.

**Optional capabilities are guidance only.** Foundations/token inspection is optional and evidence-backed: reuse/link an existing emitted-token report or Token Visualizer, or an existing project-owned computed-value/type/media view, only when the task calls for it; token samples run inside a project-styled isolated document or are supplied as data, never brand CSS in the shell. Hand-authored fixture CSS stays explicitly static — never claim it is compiler output. If no real inspection route or evidence exists, state that limitation and scope the work before adding a new surface. History means saved records/source references unless independently served historical artifacts actually exist. Instance inspection requires real instance identity and a concrete task. Do not render dormant Foundations/History/Advanced/inspector tabs, and do not copy any retail catalogue, branding, or taxonomy.

## Applied Prototype

Representative pages and connected flows built from the same real component modules and emitted tokens, usable with no developer chrome. Preserve the local navigation, links, and forms needed for the design question, label fixture-only behavior (e.g. submission/server effects), and reuse the existing consumer routes when they already serve the same pages.

## Native adapter example (registry contract)

For a new native consumer, create one browser-safe registry module as the single metadata source. It exports `definitions`, `specimens`, `themes`, `fixtures`, `experimentUrls`, `defaultSelection`, `resolveSpecimenUrl(specimenId, selection)`, `resolveAppliedUrl(specimenId, selection)`, and `mountSpecimen(container, specimenId, selection)`. The last is invoked only by the preview and dynamically imports the real component module; the registry never eagerly imports project CSS/components into the shell. Configure it via `<script type="module" data-workbench-registry="./registry.js">` on the shell (relative to the document URL); if absent or import fails, show the integration error. Serve native assets over HTTP (a one-line dependency-free local server is sufficient; no package installation).

Include a complete small integration, not a toy lookalike: one real shared form/composition and one real shared collection/list, with content/state fixtures and two structural variants. Page routes reuse those exact source modules — no duplicate whole app per variant. Source paths are example-local. If the consumer already has a registry/story system, implement an equivalent adapter instead of migrating it to these names.

**Selection object** — `{ variantId, stateId, themeId, fixtureId, viewport: { width, height } }`. IDs must resolve in the supplied metadata; unsupported combinations or missing IDs produce visible errors, never silent selection fallback. URLs may carry IDs and finite numeric dimensions only, validated before any route/render effect.

**Shapes:**

- Definition: `{ id, label, atomicLevel, purpose, source: { path, anchor }, props, slots, states: [stateIds], tokenBindings: [names], composes: [definitionIds] }` (props/slots as descriptions).
- Specimen: `{ id, label, definitionId, variants: [{ id, label }], stateIds, themeIds, fixtureIds }` plus its actual render/applied routes resolved via the two resolver functions.
- Theme: `{ id, label, tokenSource }` — declared token sources, never arbitrary URLs from imported experiment records.
- Fixture: `{ id, label, content }` — JSON-serializable representative content.
- `defaultSelection` — flat object, applied **once** at startup before dependent controls/docs render; it is not re-applied on navigation or import:

```js
{
  specimenId: "alpha",
  baselineVariantId: "compact",
  candidateVariantId: "editorial",
  fixtureId: "ordinary",
  stateId: "default",
  themeId: "light",
  viewport: { width: 1440, height: 900 }
}
```

- `experimentUrls` — `{ id, url }[]` entries the shell fetches saved JSON from over HTTP.

Navigation semantics: catalog/specimen-select navigation retains previously supported fixture/state/theme and alternative conditions where possible, otherwise initializes from that specimen's first declared fixture/state/theme and first two variants (one variant may fill both roles), preserving numeric viewport. Imported saved records use their explicit conditions instead. `Definition.states` and `Specimen.stateIds` are distinct fields — read each from its owner; never alias one to the other.

**Equal-condition comparison:** both sides render from real routes under the same fixture/state/theme/numeric layout viewport at equal displayed scale. "Fit" scales from the current container's available width and the immutable numeric layout width as `min(1, availableWidth / layoutWidth)`; comparison uses the smaller available width for both sides. Label layout dimensions and display scale separately; keep iframe layout width/height fixed and adjust only the wrapper footprint/transform, so sidebar/resize transitions never progressively shrink or reload frame sources. If the experiment's independent variable is state/theme/content/viewport rather than variant, adapt the record to preserve per-side conditions and name the independent variable explicitly — never relabel states/themes as variants.

**postMessage (only when the renderer needs it):** default native controls use declared URL selection, so no cross-window protocol is required. When needed, use a small versioned envelope `{ version: 1, type: "selection", selection: {...} }` with exact expected origin, expected window source, and object/payload/ID validation plus an allowlist of supported controls before any effect. Serve over project/local HTTP, never `file://` for this mode.

**Session notes:** hypothesis/observations/decision drafts and JSON export/import live in-session; import validates record shape, enums, IDs, and finite positive numeric viewport before applying, never executes imported strings, renders untrusted text via `textContent`, and treats fetched saved records independently of browser storage. Export is draft transfer, never "saved to project" (see experiments-and-promotion.md).
