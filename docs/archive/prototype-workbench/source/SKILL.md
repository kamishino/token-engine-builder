---
name: prototype-workbench
description: "Build token-driven component workbenches and applied prototypes. Use after design-tokens or another compatible emitted-token source when exploring real component states, comparing design variants, saving experiments, or promoting a human-selected design."
license: MIT
compatibility: ">=node-22.12"
allowed-tools: "Bash Read Write Edit Glob Grep"
---

# Prototype Workbench

Build a token-driven component workbench and an applied prototype from a project's emitted tokens and real components. Explore supported states, compare materially different design variants under controlled conditions, save durable experiments, and promote only a human-selected design into shared source. This is a reusable, framework-adaptive skill: it imposes no framework, package installation, or second token compiler on the consumer.

The intended loop is token source → real component definition → composition or page → controlled comparison → evidence and human decision → explicit promotion into shared source or token inputs. Each pass through the loop leaves durable learning behind: named alternatives, conditions, observations, and a recorded decision that can be reopened later.

This skill works alongside the token skills: `design-tokens` owns token values and the compiler of record, while this skill consumes the emitted tokens and real components those values drive. A compatible token system from another owner is accepted without imposing this repository's engine on the consumer.

Before running a command, resolve `<skill-root>` (this skill's installed folder) and `<target-skill-root>` (a sibling skill folder when copying between skills) to absolute paths, then substitute them. If you cannot resolve them, stop and ask for the skill folder. Never run a command containing literal `<` or `>` placeholders. Never hardcode installed home paths; always resolve from the actual installation.

## Architecture: Seams and Decoupling

- **Interface:** the consumer's emitted token assets (compiled token CSS or equivalent), real shared component definitions, and project-owned experiment files. The agent reads these facts from the consumer project; it never invents a disconnected palette or hand-edits generated token output.
- **Identity isolation:** a project identity change (tokens, fonts, component CSS) restyles specimens and the applied prototype but never the shell; a shell change never alters the applied prototype. Verify this from each document's resource list, not from package names — a consumer may legitimately use the same library for its own UI.
- **Failure honesty:** every surface has an explicit failure state for missing components, assets, tokens, or libraries. Missing resources are never silently replaced by plausible defaults, and an unconfigured asset copy never claims to be ready.
- **Token ownership:** token values come from the project's emitted token assets through its compiler of record. This skill never hand-edits generated token output, never duplicates token mathematics, and routes missing-token, palette, or contrast work to `design-tokens` (styling-toolchain setup to `setup-pre-tokens`, hand-invoked by the human).
- **Implementation:** the consumer's renderer, routing, and build toolchain — not a new engine shipped by this skill — stay in charge. Vanilla HTML/CSS/JS with a pinned CDN shell profile is the default for a new shell, but an existing suitable renderer, Storybook setup, or registry is reused when discovery finds one; existing project conventions are preserved.
- **Three independent styling zones:** the shell (developer chrome), the preview (one isolated specimen document), and the applied prototype (representative pages and flows). Project tokens and component CSS belong to the preview and applied zones only; the shell imports its own UI library and layout only. A project identity change must restyle preview and applied surfaces but not the shell, and vice versa — verify from each document's resource list, not package names (see `references/verification.md`).
- **One metadata source:** definitions, specimens, controls, and documentation derive from a single registry (or the consumer's existing equivalent). No disconnected documentation copy, no CSS lookalikes standing in for real components.
- **Persistence boundary:** browser drafts and exports are session transfer only. Durable learning lives in project-owned experiment files written by the agent. Promotion is a separate, explicitly authorized step that changes shared source through its existing owners.
- **Registry contract:** the one metadata source for definitions, specimens, supported states/themes, fixtures, and real render/applied routes; all catalog, docs, controls, and links derive from it (see `references/workbench-and-prototype.md`).
- **Shell profile:** a new shell uses one pinned CDN profile for its UI library and icons, initialized once after deferred resources load. On failure the shell shows an explicit unavailable state with a working retry of the same pinned resources — never a substitute library or a fake ready state.
- **Messaging discipline:** default selection travels in the URL and needs no cross-window protocol. Any renderer that genuinely requires messaging validates origin, expected window source, and payload shape before applying a control.

Load references on the branch that needs them:

| Branch | Load | When |
|---|---|---|
| [Output structure](references/output-structure.md) | `references/output-structure.md` | On every invocation, before selecting output paths or editing a consumer. |
| [Visual reference](references/visual-reference.md) | `references/visual-reference.md` | Before creating or redesigning a dashboard. |
| [Discovery and routing](references/discovery-and-routing.md) | `references/discovery-and-routing.md` | Before choosing reuse versus new construction, or when tokens, components, or a renderer may be missing. |
| [Atomic design](references/atomic-design.md) | `references/atomic-design.md` | When classifying components, writing definition metadata, or scoping coverage by level. |
| [Isolation and tokens](references/isolation-and-tokens.md) | `references/isolation-and-tokens.md` | When wiring imports, preview documents, token loading, or shell/project messaging. |
| [Workbench and prototype](references/workbench-and-prototype.md) | `references/workbench-and-prototype.md` | When building the catalog, definition pages, controls, comparison, or applied pages and flows. Follow its component-first/preview-first hierarchy, neutral shell type roles, and styled-fidelity delivery procedure (document-local component styling in the preview, equivalent to the applied page). |
| [Experiments and promotion](references/experiments-and-promotion.md) | `references/experiments-and-promotion.md` | When saving, importing, exporting, reviewing, or promoting an experiment. |
| [Verification](references/verification.md) | `references/verification.md` | Before claiming any surface passes, or when reporting what was actually exercised. |
| [Astro example](references/astro-example.md) | `references/astro-example.md` | Only when the consumer actually uses Astro, or an Astro adaptation is explicitly requested. |

Starting assets (copy and adapt; never present an unconfigured copy as ready):

- [Design System Sandbox example](examples/design-system/) — the finished, complete aesthetic example and the default sandbox starter; copy it into a writable consumer sandbox. Its token inputs/components/compiled outputs are sandbox-owned.
- [Workbench shell](assets/workbench-shell.html) — CDN-assisted developer shell; an unconfigured copy shows a missing-registry integration state.
- [Specimen preview](assets/specimen-preview.html) — minimal isolated preview document that renders one real specimen.
- [Evaluation catalog](evals/evals.json) — native cases with shipped runnable inputs (cases 3, 5, 6), the Alpha/Beta fixture is a deliberately small contract fixture (not the aesthetic target), plus greenfield/Storybook/brownfield cases that require an evaluator-provided consumer and are not runnable from the package alone.

A consumer project that already owns an equivalent experiment store, registry, or preview convention keeps it; the defaults above describe new native projects, not replacements for working consumer infrastructure.

## Process

### 1. Discover actual evidence

Read the consumer's package files, renderer and routing, components and registries, existing Storybook or workbench setup, emitted token assets, and compiler of record. Record resolved paths and facts; never ask for a fact the repository can answer. Load `references/output-structure.md` and state its Context map before selecting output paths; if a visual reference is supplied, inspect it and record the `references/visual-reference.md` visual contract before selecting or copying any starter. Missing emitted tokens, components, or a usable renderer is an explicit blocker for the integration route, not a license to fabricate defaults.
- Record the token source path, the compiler of record, the registry or Storybook location, and the real component and route paths.
- If emitted tokens are missing or palette or contrast is undecided, route that work to `design-tokens` when authorized; if the styling toolchain itself is missing, note that `setup-pre-tokens` is hand-invoked by the human. Never invent a fallback palette.
- Note which surfaces already exist (catalog, previews, applied pages, experiment store) so reuse decisions in step 2 rest on facts.

**Done when**: a short evidence brief names the token source, real components, renderer, and compiler of record with paths, or the missing prerequisite is named as a blocker.

### 2. Choose reuse or new construction

Prefer an existing suitable Storybook, workbench, registry, components, and token compiler over new construction. State the chosen route and why. New construction defaults to vanilla HTML/CSS/JS plus the pinned CDN shell profile; never install a framework or library to force this route. Do not add a competing explorer, second shell, or second token compiler without a material reason.
- Prefer extending the consumer's existing registries and story metadata over maintaining a disconnected copy.
- Reuse production page routes for the applied prototype where they serve the same pages; never maintain a duplicate application.
- New vanilla construction needs no framework or package installation; the shell may be CDN-assisted while the applied prototype follows the project's real toolchain.
- If discovery found no suitable explorer, say so explicitly and state the new-shell route and its pinned CDN profile before building.

**Done when**: the reuse-or-new route is stated with evidence, and no competing manager or compiler has been added.

### 3. Record scoped design intent

State the design question, atomic level, representative fixture content, the states, themes, and viewport that will be controlled, and the alternatives to be compared. First identify the current job — explore, compare, inspect, or review — before choosing coverage. Keep variant, state, theme, and revision as independent axes; name the independent variable when conditions differ. Uncertain evidence is recorded as uncertainty, not resolved by invention.
- Name the representative content fixtures (ordinary, narrow, and long content where those stress the design).
- State which axis is the independent variable when conditions must differ, and which axes stay controlled.
- Keep the question small enough that one workbench decision answers it; defer unrelated surface area.

**Done when**: the intent names the question, level, fixtures, controlled conditions, and alternatives before any construction.

### 4. Build one thin real slice

Link one definition to one real shared component, one isolated specimen, and one representative applied page or flow, all fed by the same metadata source and emitted tokens. A fake component, CSS approximation, or unconnected screenshot does not pass this gate. The slice is styled, not just module-reused: the specimen preview and the applied page must both load the equivalent token and component styling (see `references/workbench-and-prototype.md`), and styling must be evidenced by actual resource loads and computed styles, not mere module/DOM reuse.
- The specimen renders in its own isolated preview document; the applied page uses normal local navigation with fixture-only behavior labelled.
- The definition page shows purpose, props, slots, states, token bindings, composition, and actual source path and anchor, all derived from the one metadata source.
- Give the specimen and the applied page independent links so each surface is reachable directly.

**Done when**: one real definition renders as a specimen and in the applied surface, and both are reachable from the catalog.

### 5. Expand only justified coverage

Add atoms through templates and pages, plus connected flows, only as needed by the requested decisions. Every control corresponds to a supported input; unsupported controls are absent or disabled with a reason. Omit any optional inspector unless real instance identity and diagnostic support exist. Reuse shared source for structural alternatives; never duplicate a whole application per variant. Apply the remove-test: remove or disclose (behind a named disclosure) any secondary detail unrelated to the identified job, so the first screen stays preview-first; never render dormant Foundations/History/Advanced/inspector tabs.
- Extend coverage level by level only as the design question requires; foundations and tokens stay documented separately from UI levels.
- Flows connect pages but are not a sixth atomic level; do not rename project folders to force a taxonomy.
- Every declared control maps to a supported input; controls for unsupported conditions are absent or disabled with a reason.

**Done when**: every shipped control resolves a declared input, and coverage matches the recorded design intent.

### 6. Compare materially different alternatives

Render baseline and candidate under equal fixture, state, theme, and numeric layout viewport, at equal displayed scale, unless one differing axis is explicitly the declared independent variable. Record observations from actual measurements or screenshots where geometry matters. Missing variants, fixtures, or token outputs show visible errors, never silent fallback.
- Show both alternatives at equal displayed scale and keep the numeric layout viewport distinct from the displayed size.
- Keep variant, state, theme, fixture, and viewport as separate, visible axes in the comparison.
- Record each observation with its condition and, where geometry matters, a measurement or screenshot.

**Done when**: the comparison is viewable side by side under stated conditions, with observations recorded.

### 7. Save and review

Persist the experiment record through the agent into the consumer's project-owned experiment store (by default `prototype-workbench/experiments/<id>.json`, or an existing equivalent store). Browser export and import remain a draft transfer format; they never count as project persistence. Record the human decision and rationale, including rejection, and preserve rejected learning. A download alone is never described as saved.
- Validate the record's shape, IDs, and decisions before writing; preserve existing files on collision and never silently overwrite an experiment.
- Imported or exported records are validated and never executed as code; untrusted text is rendered as text, not markup.
- A browser download alone is never described as saved; only the agent-written project file counts as persistence.

**Done when**: the experiment record exists as a project file, reopens with browser storage cleared, and its decision — if any — names a real alternative with a human rationale.

### 8. Promote only explicitly

Promote only after a human decision and a separate scoped promotion instruction. Integrate only the chosen design into shared source, route token-input changes to their existing owner, and rebuild the compiler of record only when token outputs change. Preserve rejected alternatives and observations. Acceptance alone never mutates canonical source; no Git operation happens without an explicit separate request.
- Promote through the existing owners of shared source and token inputs; the workbench never patches production directly.
- Rebuild the compiler of record only when token outputs actually change, then re-verify representative pages.
- Keep candidate source beside current project conventions, reusing common components rather than duplicating an application.

**Done when**: promotion changed only the chosen implementation through its owner, or the absence of explicit authorization is reported as the outcome.

### 9. Verify and report actual surfaces

Reopen saved experiments with browser storage cleared, exercise the promoted result on representative pages, and check resource ownership, isolation, and geometry on the real surfaces. Report exercised checks and name every unverified surface explicitly. Build success alone is not a surface pass, and a requested surface that was not exercised is reported as unverified, never as passed. Name which fidelity and hierarchy checks were actually exercised (styled preview/applied parity, heading hierarchy, preview-first disclosure order, active navigation) in the report. Close with the `references/output-structure.md` handoff: Open (Dashboard and Applied Design System URLs, entry paths, launch command, running state), Structure (actual tree or changed paths), Edit (sources of truth), Verified / Unverified, and Source impact (promotion status, no implicit Git/deploy).
- Check that each document's resource list matches its zone ownership and that identity changes do not leak across zones.
- Exercise long content, narrow widths, keyboard focus, and coarse-pointer targets where the design depends on them.
- Where a check cannot be exercised, name that exact surface as unverified in the report.

**Done when**: each claimed surface cites exercised evidence, unverified surfaces are named, and no claim exceeds what was actually checked.

## Pre-Yield Checklist

- [ ] Evidence brief preceded construction, and the reuse-or-new route was stated with paths.
- [ ] Every specimen and applied page renders a real shared component fed by emitted tokens — no lookalikes.
- [ ] Shell, preview, and applied zones import only what they own; project identity changes left the shell unchanged.
- [ ] Comparison ran under equal declared conditions, or the independent variable was named and recorded.
- [ ] The experiment record is a project file that reopens with browser storage cleared; nothing in the browser was called "saved" unless the agent wrote it.
- [ ] Promotion, if any, followed a human decision and separate authorization, touched only the chosen design, and preserved rejected learning.
- [ ] Every claimed surface was exercised on a real surface, and unverified surfaces are named.
- [ ] No framework, package, or token compiler was installed or duplicated to force this route.
- [ ] Browser drafts and exports were never presented as project persistence, and no Git operation occurred without an explicit separate request.
- [ ] Definition metadata, controls, and rendered output all derive from the one metadata source.
- [ ] The intended loop stayed intact: real components fed both surfaces, and promotion — if any — was separately authorized.
