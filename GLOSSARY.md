# Glossary

Domain language for exploring token-driven components, comparing design alternatives, and promoting accepted designs into real applications.

## Terms

**Developer Design System Workbench**: The developer-facing environment for exploring reusable interface parts, their contracts, supported states, and design alternatives.
_Avoid_: Storybook (when none exists), Visualizer

**Design System**: The reusable foundations and components, including supported states, used to assemble the Preview.
_Avoid_: Application theme, catalog-only page

**Preview**: Representative live pages or flows assembled from the Design System's components, usable without developer controls.
_Avoid_: Demo, widget dump

**Component Preview**: A reproducible example of one component or composition under stated content, state, theme, and viewport conditions.

**Token Visualizer**: The existing token-inspection surface showing ramps, semantics, and typography. It is distinct from a component workbench and from an applied prototype.
_Avoid_: Workbench, prototype

**Specimen**: A reproducible example of one component or composition under stated content, state, theme, and viewport conditions.
_Avoid_: Story, example (when precision matters)

**Design Variant**: A named alternative design for a component or composition with an independently selectable implementation or composition.
_Avoid_: Version, theme, state

**Interaction State**: A behavioral condition such as default, loading, empty, disabled, or error. A state is not a competing design.
_Avoid_: Variant, version

**Token Theme**: A coordinated presentation mode, such as light, dark, or high-contrast, supplied by the project's token system. A theme is not a design variant.
_Avoid_: Variant, version

**Primitive token**: A raw reusable design value (color, dimension, font, composite) that other tokens may reference and that itself never aliases another token.
_Avoid_: Base token, raw token (when the tier matters)

**Semantic token**: A purpose-named alias to a primitive token, such as a background role or an action color.
_Avoid_: Global variable, theme token

**Component token**: A component-property alias to a semantic token, such as a button surface or field radius.
_Avoid_: Override, local variable

**Theme overlay**: A sparse set of alias replacements over the shared token baseline, selected as one named appearance at a time.
_Avoid_: Full theme copy, variant

**Generation recipe**: Inputs for an explicit initial token proposal; it is not the live token authority and does not override authored token values.
_Avoid_: Token source, brand contract

**Revision**: A source-history identity, such as a commit. A revision is not the same as a current named variant.
_Avoid_: Variant, version (for a current design)

**Experiment**: A deliberate comparison of design alternatives with a hypothesis, controlled conditions, observations, and a human decision.
_Avoid_: Test (when no decision is recorded), tweak

**Definition**: Reusable metadata describing what a component or composition is, what inputs it accepts, and how it composes.
_Avoid_: Instance, implementation

**Instance**: One occurrence of a component in a rendered page or flow.
_Avoid_: Definition
**Styling Zones**: The three styling-ownership zones: developer chrome, component previews, and the assembled Preview. Project tokens belong to the latter two zones, not automatically to developer chrome.
_Avoid_: Global styles

**Reference Site**: The supplied rendered example a consumer points to as a visual model; its composition and legibility guide the workbench without its assets becoming the workbench.
_Avoid_: Template, clone source

**Developer Dashboard**: The developer-facing workspace surface combining a project/actions header, a navigation sidebar, and the selected design-system or component content.
_Avoid_: Applied view, catalog-only page

**Design Reference**: The visual resource whose foundations, components, and compositions guide the consumer Design System and Preview.
_Avoid_: Template, presentation example

**Presentation Reference**: The example that guides how the workbench documents a Design System, without supplying the consumer brand.
_Avoid_: Design Reference, clone source

**Design Sandbox**: Independently owned tokens, components, and layouts for trying design ideas without restyling the current application; moving an idea into the application is a separate authorized step.
_Avoid_: Application source, promotion

**Micro-spacing**: Relationships within a control or composed component, such as icon-to-label gaps, field help, and card content.
_Avoid_: Page rhythm, outer gutters

**Macro-spacing**: Relationships between page or template regions, such as section rhythm, container gutters, and header/footer breathing room.
_Avoid_: Control padding, icon gaps

**Technical chip**: The noninteractive technical name or value treatment used for token names and technical values in documentation.
_Avoid_: Badge, interactive chip

**Atomic level**: One of the five Atomic Design levels — Atom, Molecule, Organism, Templates, Pages — classifying a component or composition by its compositional responsibility.
_Avoid_: Component type (when precision matters), folder

**Page grid**: The shared alignment of major page regions to common container tracks, distinct from internal component layout.
_Avoid_: Component grid, internal layout

**Spacing level**: One step of the numbered 4px spacing scale (`spacing-1` = 4px through
`spacing-64` = 256px); level N is 4Npx.
_Avoid_: T-shirt name, pixel value alone

**Grid span**: The integer number of page-grid tracks an outer layout box occupies.
_Avoid_: Fraction, width

**Page guide**: The noninteractive alignment inspection layer over the assembled page; it never
takes input and never carries text inside the page. It is distinct from per-region debug paint.
_Avoid_: Overlay legend, column labels

**Ramp source**: The OKLCH calculation authority for a color ramp; displayed HEX is the friendly sRGB representation, not the source.
_Avoid_: Displayed HEX, stored value alone

**Gamut guard**: The optional sRGB gamut control that reduces chroma only, disclosing clamped steps; with it off, HEX is an sRGB fallback.
_Avoid_: Lossless mapping, automatic approval

**Applied trial**: A session-only token change applied to the live sandbox and Preview; it is reversible, unsaved, and not design approval.
_Avoid_: Saved token, approved pairing

**Revision brief**: A typed proposal of applied trial changes naming source paths with typed before/proposed values, settings, and verification notes; it requires agent verification before persistence.
_Avoid_: Approval, automatic token adoption

**Scaffold**: An editable starting structure for a new workbench, distinct from a completed project design.
_Avoid_: Finished design, served output

**Worked example**: A populated demonstration of an authoring contract, not a mandatory inventory for future work.
_Avoid_: Template inventory, required sample set

**Served output**: The browser-ready presentation produced from authored inputs, distinct from the inputs themselves.
_Avoid_: Editable source, authoring input

**Prompt-specific content**: Components, compositions, data, and local interactions authored for the requested scenario, rather than label substitutions in a fixed demo.
_Avoid_: Recolored starter, fixed demo inventory

**Authored token source**: The canonical DTCG JSON file a value lives in; editing it and rebuilding changes the compiled view.
_Avoid_: Generated CSS, runtime computed value

**Compiled token view**: The CSS custom properties generated from authored sources; it is a readout, never an edit target.
_Avoid_: Source of truth, hand-edited stylesheet

**Browser bundle**: The single generated JS/CSS pair a workbench page loads; it is rebuilt from sources, never hand-edited.
_Avoid_: Runtime script, per-file loads

**Workbench revision**: A DTCG-first trial proposal (paths, typed before/proposed values, settings) produced from session trials; adopting it into an application is a separate explicit step.
_Avoid_: Approved token, saved change

**Website plan**: The structural record of a website's purpose, sitemap, page types, journeys and required states, which may be proposed or confirmed; visual style and implementation decisions remain separate.
_Avoid_: Wireframe, style guide, specification of the design

**Prototype plan**: The separately approved structure of one design experiment, which may differ from the intended site without changing its requirements.
_Avoid_: Production amendment, synchronized copy

**Client Preview**: The consumer-facing presentation of the agreed prototype scope, distinct from the local Design System and from application adoption.
_Avoid_: Secret site, second website

**Client export**: A portable snapshot of the Client Preview prepared for static hosting; it neither deploys nor approves a design.
_Avoid_: Deployment, published release

**Sitemap**: The planned hierarchy and relationships of a website's destinations; not an SEO `sitemap.xml` export.
_Avoid_: URL list, crawl output

**Page type**: A destination's reusable purpose and information structure, such as product listing or product detail; many populated URLs can share one page type.
_Avoid_: Page instance, route

**Page instance**: One populated destination of a page type, such as an individual product; instances are not additional designs.
_Avoid_: Page type, variant

**User flow**: A goal-directed sequence of destinations, actions and states that ends in an observable outcome.
_Avoid_: Sitemap, navigation menu

**Minimum complete coverage**: The smallest set of page types and required states that supports every confirmed journey; not the fewest screens regardless of missing tasks, and not every URL in a reference site.
_Avoid_: One-page prototype, full reference reproduction

**Style trial**: A deliberately partial, representative visual evaluation of one active style candidate against confirmed pages; it is not a completed website or design approval.
_Avoid_: Finished site, parallel candidate comparison

**Website overview**: The approved site structure represented by prototype destinations and journeys, with availability stated honestly; the developer-facing plan and coverage view is distinct from consumer pages.
_Avoid_: Consumer navigation, coverage report in Preview

**Design workspace**: The project-local home for durable design decisions and authored experiments, distinct from installed skill packages and from production application outputs.
_Avoid_: Skill install, build output

**UI substrate**: The third-party component library that supplies generic widget mechanics and markup contracts, reused rather than reimplemented by the skills.
_Avoid_: Kami design system, second framework

**Kami presentation**: The shared authored appearance and scaffold system layered over the UI substrate, giving the skills consistent component anatomy, states and token bindings.
_Avoid_: Consumer brand, schematic template

**Skill logic**: The owning discipline's behavior, data and workflow rules, implemented in that skill's scripts rather than in the shared presentation.
_Avoid_: Shared controller, foundation

**Consumer design**: The project-specific components, compositions and visual values an agent authors after the human's decisions, reusing the presentation's behavior contracts.
_Avoid_: Starter scaffold, foundation demonstration

**Design handoff**: A scoped request to another design discipline that references owned inputs, required approvals, unresolved decisions and the return point.
_Avoid_: Transcript, automatic pipeline step

**Structural approval**: The human decision that a website plan's sitemap, page inventory and journeys are the agreed scope; it authorizes neither a visual style nor application adoption.
_Avoid_: Design approval, implementation approval

**Structural revision**: The content hash of a website plan's validated structural block; it identifies which revision a review shows or a decision approved.
_Avoid_: File timestamp, draft number

**Read-only review**: Inspection that returns evidence and recommendations without changing project artifacts or starting a new preview.
_Avoid_: Facilitated review, silent write

**Facilitated planning review**: An explicitly authorized presentation session for discussing a proposed or confirmed website plan; presentation actions and structural decisions retain separate permissions.
_Avoid_: Approval, implementation proof

**Sitemap review**: A derived visual reading of a website plan's hierarchy, page-type schematics and journeys; editing its presentation does not make it another structural authority or proof of implementation.
_Avoid_: Editable sitemap, approval record

**Review workspace**: An owned set of authored planning-presentation inputs and derived views associated with one website plan; it is not the shared hub or another structural authority.
_Avoid_: Design workspace, installed skill package

**Review snapshot**: A fixed revision of a derived planning view, including its presentation inputs, shared for discussion; it supplies neither approval nor evidence that the application implements the plan.
_Avoid_: Live view, working copy

**Schematic template**: A proposed arrangement of content regions shared by destinations of one page type; it is neither a populated page nor working application behavior.
_Avoid_: Page instance, completed prototype

**Review style**: A reusable visual treatment of planning artifacts, independent of the planned website's consumer brand.
_Avoid_: Website design variant, token adoption

**Review revision**: The identity of a planning view's structural and authored presentation inputs; it changes when either changes and supplies no approval evidence.
_Avoid_: Structural revision, Git revision

**Live preview**: A localhost review that follows validated source edits and retains the last-valid view behind an explicit error banner while the source is invalid; only explicit saves change presentation sources.
_Avoid_: Editable plan, published page

**Client review**: Discussion of a review snapshot through the client's existing channels; there is no client platform, comment import, or live control in the review itself.
_Avoid_: Shared editing session, approval in chat

**Planned coverage**: The destinations and journeys a confirmed plan authorizes, used to judge whether an implementation or trial shows everything agreed and nothing beyond it.
_Avoid_: Built-page count, visual completeness

**Style acceptance**: The human decision that a visual direction is accepted for the prototype; it does not authorize adoption into the application.
_Avoid_: Token adoption, structural approval

**Smoke check**: A deterministic check that proves packaging, wiring or integration behavior by executing a real path; it never proves judgment, fidelity or human acceptance.
_Avoid_: Evaluation, visual review

**Agent evaluation scenario**: A reproducible task statement with reference inputs and acceptance criteria used to judge agent behavior; its evidence is the recorded run, not an automated assertion.
_Avoid_: Smoke test, unit test

**Kami Design**: The five-skill family shipped from this package — guide, site plan, prototype, tokens and token setup. A family name, not a skill: each member keeps its own artifact ownership and invocation permission.
_Avoid_: Suite (when precision matters), design system

**Workspace explorer**: A derived reading of skill handoffs and a design workspace's owned artifacts; it grants no execution or approval authority.
_Avoid_: Project dashboard, approval console

**Adoption authorization**: The human decision permitting accepted design evidence to become application token values through the owning token workflow.
_Avoid_: Compilation, build success
