# Prototype Workbench Skill Brief

> **Status:** Authoring brief for a **proposed**, not yet shipped, `prototype-workbench` skill.
> **Audience:** An AI agent (or human) that will author that future skill.
> **Use:** This document specifies what to build and how to reason about it. It is not `SKILL.md`, an installed skill, or evidence that the workbench already exists. Author skill, files, or runtime code from this brief only after a separate request; do not claim the future skill has been tested because this brief describes it.
> **Research date:** 2026-11-13. Verify external versions and routes before implementation; this date records the research profile, not a promise that CDN assets or documentation will remain unchanged.

## Purpose and intended outcomes

The future `prototype-workbench` skill must let an AI agent answer one practical question quickly and repeatedly:

> Given a project's emitted design tokens and real interface components, can a designer/developer see a credible design at the level that matters, compare a materially different alternative, preserve what was learned, and promote only the accepted result into the real application?

The intended loop is:

```text
token source
  → real component definition
  → composition / template / page / connected flow
  → controlled comparison
  → evidence + human design decision
  → explicit promotion into shared source or token inputs
```

The skill succeeds when it produces:

1. **A Developer Design System Workbench** for exploring reusable definitions, supported states, source links, and design alternatives.
2. **An Applied Prototype** containing representative pages and connected flows built from the same reusable components, usable without developer chrome.
3. **Durable design learning**: named alternatives, controlled comparisons, observations, and a recorded human decision that can be reopened after reload.
4. **Honest promotion**: only the accepted alternative changes shared components, templates, or token inputs, through their existing owners.
5. **Concrete evidence**: a browser or other actual-surface check for each claim, with unverified surfaces named explicitly.

The skill is not primarily a token gallery, a screenshot viewer, a Storybook replacement, or a visual-only showcase. A component that renders only in the workbench but lacks an applied page or flow test is incomplete when the user's question depends on composition, representative content, or navigation.

## Canonical terminology

Use these terms consistently in the future skill, code, examples, and documentation.

**Developer Design System Workbench**: The developer-facing environment for exploring the project's reusable interface parts, contracts, supported states, and design alternatives. _Avoid:_ “Storybook” when no Storybook integration exists; “Visualizer” for the whole environment.

**Applied Prototype**: Representative pages and connected flows assembled from the same design-system components explored in the workbench. It must be usable without developer controls. _Avoid:_ Calling it merely a “preview” when it is intended to test a page or flow.

**Specimen**: A reproducible example of one component or composition under stated content, state, theme, and viewport conditions.

**Token Visualizer**: The existing token-inspection surface in this repository (`src/shared/visualizer.ts`, `renderVisualizerHtml` / `VisualizerModel`). It shows ramps, semantics, typography, and one specimen card. It is distinct from an Applied Prototype and from a component workbench. Do not rename or silently repurpose it.

**Design Variant**: A named alternative design for a component or composition. A variant has an independently selectable implementation or composition.

**Interaction State**: A behavioral condition such as `default`, `loading`, `empty`, `disabled`, or `error`. A state is not automatically a competing design.

**Token Theme**: A coordinated presentation mode, such as light, dark, or high-contrast, supplied by the project's token system. A theme is not a design variant.

**Revision**: A source-history identity, such as a Git commit. A revision is not the same thing as a current named variant.

**Experiment**: A deliberate comparison of design alternatives with a hypothesis, controlled conditions, observations, and a human decision.

**Definition**: Reusable metadata describing what a component or composition is, what inputs it accepts, and how it composes.

**Instance**: One occurrence of a component in a rendered page or flow. Instance-level diagnostics are optional and must not be confused with reusable definitions.

**Shell / preview / applied prototype**: Three styling-ownership zones. The shell is developer chrome; the preview renders a specimen; the applied prototype renders a page or connected flow. A project token belongs to the latter two zones, not automatically to the shell.

## Relationship to existing skills and Storybook

### Existing token skills

`design-tokens` owns the token pipeline and design decisions that produce token values. Its architecture calls `tokens.config.json` the recorded brand contract and compiled CSS the consumption seam; the agent must edit the recorded spec, never generated token files ([design-tokens skill](../src/skills/design-tokens/SKILL.md)). Its [engine and build reference](../src/skills/design-tokens/references/engine-and-build.md) defines when this project uses the target project's compiler as compiler of record and when engine output is staging.

The future `prototype-workbench` skill must:

- consume the project's actual emitted tokens and either compile through the project's existing compiler of record or use this repository's engine only when that is the project's existing route;
- never hand-edit generated token CSS to make a design look better;
- never duplicate OKLCH ramp mathematics, contrast audits, or token compilation in the workbench skill;
- route missing-token, palette, or contrast work to `design-tokens`, and styling-toolchain installation to `setup-pre-tokens` when that setup is needed and authorized;
- accept a compatible token system from another owner without imposing `token-engine` on every consumer;
- surface a missing token prerequisite rather than inventing a disconnected palette, installing tools silently, or overriding generated files.

`prototype-workbench` is framework-adaptive. It must work with the consumer project's own renderer, component APIs, routing, and build system. PT Tools with Astro is a worked example, not a mandatory stack.

### Storybook: useful model, not a required dependency

The workbench is recognizably similar to Storybook. Storybook's own introduction describes a development-only workshop, isolated iframe previews, named stories for component variations, docs, and composing components into pages ([Why Storybook](https://storybook.js.org/docs/get-started/why-storybook)). Its args documentation shows a JSON-serializable object, defined at story, component, or global level, that changes props without changing component code ([Args](https://storybook.js.org/docs/writing-stories/args)).

Borrow those contracts conceptually:

| Storybook concept                         | Workbench requirement                                                                                                                                                                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Isolated story                            | A specimen rendered in an isolated preview document from a real shared component, not a CSS lookalike.                                                                                                                                           |
| Args / controls                           | Declared, serializable inputs for props, slots, content fixtures, states, and token overrides. Unsupported controls must be absent or disabled with an explanation.                                                                              |
| Named stories                             | Named variants and supported states; changing one does not rewrite the component implementation.                                                                                                                                                 |
| Docs / Autodocs-like tables               | Purpose, props, slots, states, token bindings, source, and composition generated from one metadata source.                                                                                                                                       |
| `postMessage` shell/preview communication | A small, origin- and payload-validated protocol, only when the target renderer needs it.                                                                                                                                                         |
| Static build / hosted review              | Git-versioned source is sufficient for durable history. Hosted review, version endpoints, and visual-history services are optional additions, not a prerequisite ([Publish Storybook](https://storybook.js.org/docs/sharing/publish-storybook)). |

An existing suitable Storybook setup should be reused instead of adding a competing explorer. In that case, keep the project's story/rendering conventions, and add the independent Applied Prototype route plus experiment records around it. Do not layer a second developer UI over Storybook's manager. A new neutral workbench may use the smaller custom shell described below; “Storybook-inspired” must not be presented as “implements Storybook.”

## Two surfaces and ownership

### Developer Design System Workbench

The workbench answers: _What exists, what contract does it expose, what state/content conditions are supported, and what alternative is being tested?_

Its baseline scope is the complete loop:

```text
explore → compare → review → promote
```

It must provide, as applicable to the requested design question:

- a searchable catalog of real definitions and linked specimens;
- a definition page with purpose, props/inputs, slots, states, token bindings, composition dependencies, and actual source path/anchor;
- rendering of the real shared component in an isolated preview document;
- declared controls for state, content fixtures, viewport, token theme, and design variant;
- side-by-side or synchronized comparison under equal conditions;
- Applied Prototype links that open the same component or composition in a representative page/flow;
- session review notes and a durable experiment record;
- an explicit, authorized promotion path into shared source or token inputs;
- responsive navigation and usable keyboard/touch behavior.

Advanced DOM-tree or instance-level inspection is optional. Implement it only when the target project has a credible instance identity and diagnostic use case. Never ship an inert inspector button or an empty mandatory panel merely to match another workbench's feature list.

### Applied Prototype

The Applied Prototype answers: _Does this design work as a page or connected user flow with representative content?_

It must:

- use the same reusable components and emitted tokens as the workbench specimens;
- contain representative templates/pages and the requested connected flows;
- preserve local navigation, links, forms, or other flow behavior needed for the design question, with fixture-only behavior clearly labelled;
- work without workbench chrome, comparison controls, or developer panels;
- expose overflow, wrapping, hierarchy, and composition failures that isolated component review cannot reveal.

The Applied Prototype is not a second public application. If the project already has a retail or user-facing route that serves the same pages, link to it rather than maintain a duplicate.

### Token inspection remains separate

The existing Token Visualizer is a ramps/semantics/typography token inspector, not a page or interaction prototype. The future skill may link to it from Foundations/token documentation, but a swatch page does not satisfy component, composition, or flow acceptance.

### Isolation and import ownership

Isolation is first a styling and document-ownership rule, not a vague promise of “no leakage.”

| Surface           | May import                                                                                             | Must not import merely because the shell does                        |
| ----------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Workbench shell   | Shell UI library, shell layout CSS, workbench metadata/scripts                                         | Project token CSS, prototype CSS, brand fonts, global project resets |
| Specimen preview  | Real component implementation, prototype/component CSS, emitted project tokens, representative content | Shell UI library, workbench navigation CSS, developer controls       |
| Applied Prototype | Real components, representative pages/flows, emitted project tokens, prototype styles                  | Workbench navigation, comparison controls, inspector styles          |

Additional rules:

1. Specimens belong in separate preview documents (for example iframes) so shell and project global CSS do not share a document cascade.
2. Foundations/token examples that depend on project tokens must render inside an isolated document, or receive token values as data. Never load brand CSS globally only to draw a swatch.
3. The shell gets the documented library cascade; the workbench author writes only workspace layout CSS. Do not add another framework reset or icon font to compensate for incorrect library markup.
4. A consumer project may independently use a shell library for its own UI. Checks must verify actual imported assets and cascade ownership, not impose a blanket package-name ban.
5. Shared components must not depend on workbench-only context, props, scripts, or storage.
6. If shell and preview communicate, validate message origin, expected source, and payload shape before applying a declared control. CSS isolation does not provide a security sandbox.
7. A project-identity change must restyle specimens and the Applied Prototype, but not the developer shell. A shell-identity change must not alter the Applied Prototype.
8. Every page must retain an explicit failure state for missing components, assets, tokens, or libraries. Missing resources are not silently replaced by plausible defaults.

## CDN shell selection

### Researched comparison

| Option                                          | Documented model                                                                                                                                                                                                                                                                                                                                                                        | Fit for this skill                                                                                                                                                              |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Basecoat + Lucide (default for a new shell)** | Basecoat provides framework-independent semantic-HTML components through CDN or npm; JavaScript components initialize through a documented lifecycle ([Installation](https://basecoatui.com/installation/)). Lucide provides framework-independent SVG icons and recommends pinned versions rather than `@latest` ([Getting started](https://lucide.dev/guide/lucide/getting-started)). | Smallest neutral fit for a new developer shell: accessible/native controls, sidebar/cards/dialogs, no framework renderer required, and no need to restyle prototype components. |
| Bootstrap                                       | CDN CSS/JS, utilities, many native components, and integrity examples ([Introduction](https://getbootstrap.com/docs/5.3/getting-started/introduction/)).                                                                                                                                                                                                                                | Viable when the existing project already uses Bootstrap or its as-is component vocabulary is desired. Do not migrate it solely to match this brief.                             |
| Web Awesome                                     | CDN theme plus module autoloader and custom elements ([Installation](https://webawesome.com/docs/)).                                                                                                                                                                                                                                                                                    | Viable when custom-element architecture and its component set fit the existing project. It is a different component model, not a drop-in HTML swap.                             |
| Pico                                            | The maintenance page says v2.1.1 is final and repositories are archived ([Maintenance](https://picocss.com/docs/maintenance)).                                                                                                                                                                                                                                                          | Do not choose it for a new long-lived shell.                                                                                                                                    |

This is a **documented-fit judgement for this use case**, not an exhaustive market ranking or a measured performance/accessibility benchmark. Reuse an existing suitable shell instead of forcing a migration.

### Default profile and update rule

The PT Tools case study supplied a verified starting profile on 2026-11-13:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/basecoat-css@1.1.0/dist/basecoat.cdn.min.css"
/>
<script src="https://cdn.jsdelivr.net/npm/basecoat-css@1.1.0/dist/js/all.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lucide@1.72.0/dist/umd/lucide.min.js" defer></script>
```

Treat this as an example profile, not a timeless latest-version promise. Before implementation, verify the exact files exist in the chosen release, follow each library's documented initialization, and pin asset versions together in one shell profile.

Shell construction rules:

- Use library recipes and semantic HTML first; let the library reset, focus rings, component chrome, and initialization own their documented behavior.
- Add only workspace-specific layout CSS. Correct bad markup or cascade ownership instead of overriding library components with a second theme.
- Keep checkbox/range glyph geometry separate from their 44px-or-larger hit areas; resize labels/rows, not the glyph.
- Prefer native select, buttons, checkboxes, and inputs where the library recipe calls for them. Keep keyboard focus visible once.
- CDN availability is a prerequisite. If the CDN fails, show an explicit unavailable-library state and allow retry. Do not fabricate “ready” controls or silently substitute another library.
- CDN assistance does not forbid the consumer project's normal build, bundler, or dev server. The shell may be CDN-assisted while the Applied Prototype follows the project's real toolchain.
- Keep all shell CSS/JS in the shell document. Preview and Applied Prototype documents must not inherit shell assets; verify this from document resource lists, not from package names.

## Atomic Design and the component contract

### Five levels

Brad Frost's chapter defines Atomic Design as a **non-linear mental model**, not a mandatory waterfall or folder structure ([Chapter 2](https://atomicdesign.bradfrost.com/chapter-2/)):

1. **Atoms** — indivisible UI elements such as labels, inputs, buttons, text, and media that cannot be split further without losing function.
2. **Molecules** — simple groups of atoms that carry out one recognizable task, such as a search form.
3. **Organisms** — distinct sections composed of molecules and/or atoms, such as a product grid or site header.
4. **Templates** — page-level arrangements that articulate content structure. Templates use placeholder or variable-length content to expose structural constraints.
5. **Pages** — specific instances of templates populated with representative real content. Pages test whether the lower-level patterns survive real content and provide feedback back into them.

**Foundations and tokens** (color, type, spacing, media rules) are documented separately from UI atoms. A **flow** connects pages but is not a sixth atomic level. Level is determined by role and composition, not DOM-node count. Do not rename project folders merely to force a taxonomy, and do not treat “atoms → molecules → organisms” as a strict dependency waterfall.

### Definition and specimen contract

Maintain **one metadata source** for definitions. Reuse or extend the project's existing registry/story metadata; do not maintain a disconnected copy for documentation. Each definition must record, as applicable:

- stable definition ID and human label;
- atomic level;
- purpose;
- actual source path and anchor;
- props/inputs;
- slots;
- supported interaction states;
- token bindings;
- nested definitions/composition dependencies;
- link to a real render route and specimen.

Each specimen must supply:

- the definition ID;
- a real shared implementation route;
- deterministic representative content or a named fixture;
- declared state, variant, theme, and viewport conditions;
- only supported controls, with unsupported controls absent or disabled with an explanation.

The metadata must remain truthful: documentation, controls, and rendered output all derive from the same definition source.

### PT Tools worked example

The PT Tools case study uses two grounded types in `apps/storefront/prototype/src/lib/design-system-registry.ts`:

- `DesignDefinition`: `id`, `label`, `atomicLevel`, `purpose`, `source`, `props`, `slots`, `states`, and `tokenBindings`;
- `SpecimenDefinition`: `id`, `group`, `definitionId`, `url`, and `selectableStates`.

Use that as an example of linking metadata to real routes. Do not prescribe its 24-entry catalogue, retail domain, Vietnamese labels, routes, or “Overview / Components / Patterns / Templates” groups as universal requirements.

## Experiments, persistence and promotion

### Axes that must stay separate

An experiment may compare:

- **Design Variants**: alternative component styling or template/page/flow composition;
- **Interaction States**: default, loading, empty, disabled, error, etc.;
- **Token Themes**: light/dark/high-contrast or another project-supplied presentation mode;
- **Revisions**: current source versus a specific Git revision;
- **Conditions**: representative content fixture and layout viewport.

A dark theme, a loading state, and a compact product card are not interchangeable “versions.” Keep all independent axes visible in the experiment record.

### Saved experiment record

Default new consumer storage is the consumer project's `prototype-workbench/experiments/<experiment-id>.json`. It is **not** this skill repository's `docs/` and not the installed skill folder. Reuse an existing equivalent store when one already exists. Keep candidate source changes beside existing source conventions and reuse common components; do not duplicate an entire application per variant.

The following is a proposed workbench record, not a Token Engine schema:

> **Archived contract (2026-11-13, historical):** the archived skill used `schemaVersion: 2` with an explicit, required `specimenId` (this brief's version-1 example below is historical and is not read by the archived shell). The archived record and migration-only policy live in `docs/archive/prototype-workbench/source/references/experiments-and-promotion.md`.

```json
{
  "schemaVersion": 1,
  "id": "catalogue-layout-density",
  "title": "Compare compact and editorial catalogue layouts",
  "hypothesis": "The editorial layout improves scanning without increasing showcase-page height beyond one viewport at 1440px.",
  "baselineVariantId": "catalogue-compact",
  "candidateVariantId": "catalogue-editorial",
  "conditions": {
    "fixtureId": "catalogue-representative",
    "themeId": "light",
    "stateId": "populated",
    "viewport": { "width": 1440, "height": 900 }
  },
  "sourceRevision": null,
  "tokenSource": "build/tokens.css",
  "observations": [
    "Editorial cards keep prices aligned at 1440px.",
    "The editorial section exceeds the target height on narrow content."
  ],
  "decision": {
    "status": "reviewed",
    "chosenVariantId": null,
    "rationale": "Needs a narrow-layout revision before promotion."
  }
}
```

`sourceRevision: null` means work is not committed; it must remain visibly uncommitted rather than being called a named revision. IDs must refer to existing variants/components, and `conditions.viewport.width` / `height` are numeric layout dimensions.

### Save, commit, promote: five distinct operations

| Operation         | Meaning                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Browser tweak** | Temporary, in-memory draft. Changing a dropdown, range, or token override does not persist anything.                                                                                 |
| **Export/import** | Portable transfer of a draft record. Import validates shape and IDs, never executes imported content, and preserves existing files on collision.                                     |
| **Save**          | The AI agent validates the record and writes the experiment definition plus any agreed candidate source changes to the project. A browser download alone is not project persistence. |
| **Commit**        | Only on an explicit user request. Saving must not create a branch, checkout, commit, tag, or push automatically.                                                                     |
| **Promote**       | Only on an explicit human decision and authorization. The accepted design becomes the shared implementation; token changes go back to `design-tokens` and its compiler of record.    |

`decision.status` is `draft`, `reviewed`, `accepted`, or `rejected`. `chosenVariantId` is `null` until a choice is made, and `rationale` records why. Either baseline or candidate may win. Acceptance alone does not mutate production source; promotion is a separate, scoped action. Promotion must rebuild the compiler of record only when token outputs change, and then verify the representative pages. Preserve rejected alternatives and their learning; do not silently delete them.

### Controlled comparison and history

- Use identical fixtures, token theme, interaction state, and numeric layout viewport for both alternatives unless one is the declared independent variable.
- Show both at equal scale. Distinguish layout viewport from displayed/scaled size.
- Named variants in current source are **not frozen historical builds**.
- Git tracks source history. A commit hash or URL alone does not materialize historical source.
- A historical render comparison requires real, independently served artifacts or revisions. Otherwise report “historical preview unavailable”; do not show two current renders as a locked baseline.
- Missing variants, fixtures, assets, themes, or token outputs are visible errors. Never fall back silently to an unlabelled default.
- A stale source or token reference is reported as stale, not claimed reproducible.

## Future skill package

The future skill source belongs under `src/skills/prototype-workbench/` in this repository. This section is a blueprint for that future author; it does not authorize creating those files in this documentation task.

```text
src/skills/prototype-workbench/
├── SKILL.md
├── references/
│   ├── discovery-and-routing.md
│   ├── atomic-design.md
│   ├── isolation-and-tokens.md
│   ├── workbench-and-prototype.md
│   ├── experiments-and-promotion.md
│   ├── verification.md
│   └── astro-example.md
├── assets/
│   ├── workbench-shell.html
│   └── specimen-preview.html
├── evals/
│   └── evals.json
└── scripts/                 # optional; only after a real deterministic need appears
```

### How each file earns its place

| File                                      | Required content                                                                                                                                                                                                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SKILL.md`                                | Trigger-oriented frontmatter (`name: prototype-workbench`, quoted trigger-style `description`, `license`, `compatibility`; resolve the actual compatibility value when implementing), ordered workflow, branch-to-reference routing table, and completion gates. Keep it under roughly 500 lines. |
| `references/discovery-and-routing.md`     | New versus existing-project discovery; reuse of Storybook, shell, components, and compiler; missing token/tool prerequisites; when not to build a workbench.                                                                                                                                      |
| `references/atomic-design.md`             | Five-level taxonomy, definition/specimen/instance distinction, contextual classification rules, and template-to-page feedback.                                                                                                                                                                    |
| `references/isolation-and-tokens.md`      | Shell/preview/prototype ownership, permitted imports, token-consumption interface, messaging validation, and identity-change isolation test.                                                                                                                                                      |
| `references/workbench-and-prototype.md`   | Real rendering, docs, controls, responsive layout, navigation, comparison, and optional inspection.                                                                                                                                                                                               |
| `references/experiments-and-promotion.md` | Experiment record, controlled comparison, save/import/export, decision lifecycle, promotion, and stale/missing-history handling.                                                                                                                                                                  |
| `references/verification.md`              | Observable functional, geometry, keyboard/touch, responsive, and isolation proof; handling of unverified surfaces.                                                                                                                                                                                |
| `references/astro-example.md`             | A PT Tools-inspired, end-to-end example using real project imports and routes, without making Astro a prerequisite for every consumer.                                                                                                                                                            |
| `assets/workbench-shell.html`             | A CDN-assisted starting shell, adapted to the consumer's renderer and current pinned library profile.                                                                                                                                                                                             |
| `assets/specimen-preview.html`            | A minimal isolated preview document template, not a full prototype application.                                                                                                                                                                                                                   |
| `evals/evals.json`                        | Future skill-evaluation prompts, inputs, and expected outcomes.                                                                                                                                                                                                                                   |
| `scripts/`                                | Only real, reusable deterministic verifiers after repeated need. Do not ship empty directories, imagined commands, generated token math, or a second compiler.                                                                                                                                    |

### Organization borrowed from `diagram-design`

The linked [diagram-design skill](https://github.com/cathrynlavery/diagram-design/tree/main/skills/diagram-design) uses one routing `SKILL.md`, on-demand `references/`, copy/adapt `assets/`, and deterministic `scripts/` ([raw `SKILL.md`](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/SKILL.md), [directory API](https://api.github.com/repos/cathrynlavery/diagram-design/contents/skills/diagram-design)). Copy those **principles**, not its diagram catalogue, quality rules, or volume:

- `SKILL.md` routes; references carry depth only on the branch that needs them.
- Every reference link states when to load it.
- Assets are starting templates, never pretend framework integrations.
- Scripts exist only for deterministic steps that benefit from repeatability.
- Write original text and assets. Upstream material is MIT-licensed ([LICENSE](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/LICENSE)); retain its notice if substantial content is reused.

The installed skill directory contains reusable instructions and templates only. Consumer experiment definitions, client-specific data, source components, and canonical project styling stay in the consumer project. Skill source (`src/skills/`) and generated output (`skills/`) must not be hand-edited or confused during future implementation; follow the repository's current skill lifecycle and build conventions.

## Agent execution workflow

The future skill must instruct its agent to work in this order, with an observable completion gate after each step:

1. **Discover actual evidence.** Read project package, renderer, shell, components, routes, token source/outputs, existing Storybook/workbench, and compiler of record. Record resolved paths and facts; never ask for facts available in the repository.
2. **Select reuse or new construction.** Prefer an existing suitable Storybook/workbench, components, registry, and token compiler. State the route and why. Do not add a competing directory, second compiler, or second shell without a material reason.
3. **Record scoped design intent.** State the question, atomic level, representative fixture, states/themes, alternatives, and conditions that will be controlled. Treat uncertain evidence as uncertainty, not an authorization to invent a new system.
4. **Build one thin real slice.** Link one definition to one real component, specimen, and representative page/flow. A fake component or unconnected screenshot does not pass this gate.
5. **Expand justified coverage.** Add atoms through templates/pages and flows only as needed by the requested decisions. Every control must correspond to a supported input.
6. **Create and compare alternatives.** Use equal conditions unless the independent variable is explicit. Collect observations with actual measurements or screenshots where geometry matters.
7. **Save and review.** Persist the experiment record through the agent into project files; browser export/import remains a transfer format. Record the human decision and rationale, including rejection.
8. **Promote only on explicit authorization.** Integrate the accepted design into shared source/token owners, preserve rejected learning, and rebuild the compiler of record when token outputs changed.
9. **Verify the actual surfaces.** Reopen saved experiments with browser storage cleared, test the promoted result in representative pages, and report exercised versus unverified checks. Never claim a full gate from build success alone.

Advanced tree/instance inspection is an optional branch at step 5. If absent, remove its controls and empty panels rather than advertising unavailable capability.

### Copy-ready authoring task

Use this brief to author the future skill package. Work from the repository's current skill lifecycle and build conventions, not from this brief alone. Create and implement the referenced package files before claiming they exist, then evaluate the skill with fresh consumer fixtures. Keep PT Tools as an end-to-end example rather than a universal stack, and do not modify the existing Token Visualizer as part of the workbench.

## Acceptance and evaluation

### Functional acceptance

A completed workbench satisfies all of these:

- Workbench and Applied Prototype render the same real shared implementation.
- A change made once in shared source propagates to both surfaces.
- Declared variant, state, and route links open the exact specimen/page they name.
- Changing project identity/tokens restyles specimens and the Applied Prototype but leaves the shell unchanged.
- A saved experiment reloads after browser storage is cleared.
- A downloaded draft is never described as repository persistence.
- The Applied Prototype contains representative content and functional local navigation for its requested flows; fixture-only behavior is labelled.
- Promotion changes canonical source/token inputs only after the recorded decision, and verification exercises representative pages afterward.

### Visual and interaction acceptance

Inspect both macro and micro spacing:

- **Macro:** grouping, gutters, content-aware columns, preview/docs proportions, sidebar open/closed after transitions settle, and no cumulative shrink on resize.
- **Micro:** box model, label/control alignment, glyph size separate from hit area, focus order and single visible focus ring, and table cell insets.
- Exercise desktop and mobile widths, sidebar open/closed, 200% browser zoom, reduced motion, keyboard navigation, and coarse-pointer targets.
- Long type/token strings must neither break ordinary labels into fragments nor overlap adjacent columns. An internal scrolling region must not become document-level horizontal overflow.
- Iframe “Fit” must keep layout width truthful; display scaling is labelled separately from the numeric layout viewport.
- Resizing must not progressively shrink the workspace or reload specimens merely to force a fit.

### Future evaluation prompts

These are proposed evaluations for the unwritten skill. Do not report them as runs performed for this brief.

**1. Greenfield component-to-page workbench**

_Input:_ A project with emitted tokens and two real component groups, but no workbench.

_Expected:_ The agent creates a neutral workbench, real specimens, definition documentation, shared controls, and a representative Applied Prototype connecting the components into a page/flow. Changing the project identity updates specimens/prototype but not the shell.

_Required evidence:_ Desktop and mobile screenshots, resource-isolation checks, and a shared-source change propagating to both surfaces.

**2. Brownfield Storybook/compiler reuse**

_Input:_ A project with a suitable existing Storybook setup, real components, and an existing token compiler.

_Expected:_ The agent reuses Storybook and the compiler, adds only an independent Applied Prototype route and durable experiment records, and creates no competing explorer or second token compiler.

_Required evidence:_ A reuse map, diff showing no duplicate workbench/compiler, identity-isolation check, and working saved-experiment reload.

**3. Structural experiment and promotion**

_Input:_ Two catalogue-structure alternatives with equal representative fixtures and an explicit human decision requesting promotion of one.

_Expected:_ The agent saves the experiment to project files, reloads it with browser storage cleared, compares both under identical declared conditions, records the rationale, and promotes only the accepted alternative into shared source/token owners while preserving rejected learning.

_Required evidence:_ The saved experiment record, equal-condition comparison, post-promotion representative-page checks, and long-content or narrow-width failure cases where applicable.

## PT Tools lessons

PT Tools is a concrete case study, not the skill's required stack or catalogue. Its useful lessons are:

- Keep developer-shell/root layout styling separate from retail prototype styles.
- Link a registry entry to a real render route; do not render decorative approximations.
- Follow the selected UI library's HTML, cascade, and initialization recipes instead of correcting layout by stacking local overrides.
- Size the click/touch target on the label or row, not by stretching a checkbox or range glyph.
- Use content-aware columns rather than forcing a whole workspace into a fixed desktop width.
- Let purpose text sit next to the selected title and keep definition headings in a clear page → panel → subsection hierarchy.
- Specify long metadata, table wrapping, and internal scrolling deliberately instead of applying blanket `overflow-wrap` behavior.

Earlier PT Tools screenshots also exposed overlapping Properties type text, and the prior final answer overstated which verification scenarios had actually been exercised. Convert that lesson into evidence discipline: screenshots and measurements are required for geometry claims, and every unverified scenario must be named. This brief does not retroactively claim that all PT Tools scenarios passed.

## Sources

### Local repository sources

- [Design Tokens skill](../src/skills/design-tokens/SKILL.md) — recorded spec, generated-output ownership, and verification honesty.
- [Engine and Build reference](../src/skills/design-tokens/references/engine-and-build.md) — compiler of record and engine staging boundary.
- [Token Visualizer implementation](../src/shared/visualizer.ts) — `VisualizerModel` and `renderVisualizerHtml`, the existing token inspector.
- [Token Engine Builder README](../README.md) — source versus generated skill output and existing skill lifecycle context.
- [Documentation Index](README.md) — maintained planning versus dated research/archive conventions.

### External primary sources

- Storybook, [Why Storybook](https://storybook.js.org/docs/get-started/why-storybook) — development workshop, isolated iframe, named stories, component-to-page workflow.
- Storybook, [Args](https://storybook.js.org/docs/writing-stories/args) — JSON-serializable story/component/global arguments and argument composition.
- Storybook, [Publish Storybook](https://storybook.js.org/docs/sharing/publish-storybook) — static builds, hosted review, versioning/history, and Component Publishing Protocol levels.
- Brad Frost, [Atomic Design, Chapter 2](https://atomicdesign.bradfrost.com/chapter-2/) — atoms, molecules, organisms, templates, pages, and non-linear feedback.
- Basecoat, [Installation](https://basecoatui.com/installation/) — CDN versus npm, semantic markup, JavaScript initialization, and stylesheet order.
- Lucide, [Getting started](https://lucide.dev/guide/lucide/getting-started) — pinned CDN versions and vanilla-JS icon initialization.
- Bootstrap, [Introduction](https://getbootstrap.com/docs/5.3/getting-started/introduction/) — pinned CDN CSS/JS and native component model.
- Web Awesome, [Installation](https://webawesome.com/docs/) — theme, utilities, and custom-element autoloader model.
- Pico, [Maintenance](https://picocss.com/docs/maintenance) — v2.1.1 final and unmaintained status.
- Cathryn Lavery, [diagram-design skill](https://github.com/cathrynlavery/diagram-design/tree/main/skills/diagram-design), [raw `SKILL.md`](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/SKILL.md), [directory API](https://api.github.com/repos/cathrynlavery/diagram-design/contents/skills/diagram-design), and [MIT license](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/LICENSE).

### PT Tools case-study source

- `apps/storefront/prototype/src/lib/design-system-registry.ts` in the separate PT Tools project root — `DesignDefinition` and `SpecimenDefinition`. This is an observed case-study example, not a file that the token-engine-builder skill can assume to exist in every consumer.
