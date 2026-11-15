# Reference to Design System

Use this guide whenever a visual reference is supplied. It turns the reference into a reusable Design System and a Preview composed from the same implementations. It does not replace the skill's workspace, privacy, HTTP or handoff instructions.

## 1. Separate the two kinds of evidence

- **Design reference:** the user's image, URL or page. It supplies consumer foundations, components and compositions.
- **Presentation reference:** an example such as a styleguide that supplies how the catalog documents specimens. It supplies presentation grammar, not the consumer's brand, fonts, colors or content.

Default presentation reference: [8xflow styleguide](https://8xflow-styleguide.webflow.io/8xflow-figma-to-webflow-styleguide), unless the human supplies another. Use its compact class/token–value–sample tables and Typography → Colors → Spacing → Grid → Imagery hierarchy, followed by the consumer's friendly Atomic component groups. Its fonts, colors and measurements are not consumer brand evidence.

Inspect the whole supplied resource. For a URL, inspect rendered content and accessible styles. For a raster, distinguish observed structure from estimated values; the raster's stored dimensions are facts, while its displayed size does not establish a viewport. Exact fonts, breakpoint behavior and interactions that cannot be recovered are **estimated** or **unknown**, never presented as extracted. Current-site font or style evidence is separate from proof of the historical screenshot's face.

When the supplied reference cannot be opened at all — a missing path, an expired URL, an unreadable image — ask for it again as part of the direction step instead of guessing at its contents. If it stays unavailable, build only from what the human states, keep every visual claim `unknown`, and report the fidelity criterion as failed rather than silently substituting invented values.

### Measurement ledger

Alongside the component inventory, record the concrete geometry behind foundation claims:

| Source region | Property | Source measurement | Confidence / method | Current-site evidence | Rendered measurement | Discrepancy / correction |
| --- | --- | --- | --- | --- | --- | --- |

Measure radius, padding, gutters, section gaps, card/image ratios, typography roles and component anatomy in **source pixels** and normalize rendered coordinates by rendered content width divided by source content width. Inspect corners at native resolution and retain an uncertainty range where antialiasing or background similarity prevents an exact radius. A component count, generic starter radius or computed font name alone does not prove geometry or face fidelity. Use actual computed panel/card boxes and component anatomy for rendered measurements.

## 2. Build an evidence inventory

Before coding, place the inventory in the workspace `reference-analysis.md` using the schema owned by [agent-authoring.md](agent-authoring.md); it is the same record for both routes. One row per reusable type:

| Region/type | Atomic level | Responsibility | Variants | Evidence | Depends on | Path | Specimen | Preview occurrence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

Record provenance for each material claim: **observed**, **estimated**, **proposed** or **unknown**. Components discovered from the reference are entries; an accessibility, responsive or local interaction that the reference cannot prove is proposed. Unknown cart, form, navigation or account behavior stays unknown unless the user supplies it. Human approval of an inventory is recorded separately and never turns an estimate into an observation.

### Counting with Atomic Design

Count unique reusable responsibilities, not HTML tags, rendered instances, sizes, colors or interaction states:

- **Atoms** are the smallest functional building blocks.
- **Molecules** combine atoms into a simple reusable unit.
- **Organisms** compose molecules/atoms into a distinct page section.
- **Templates** place organisms in a layout/content structure.
- **Pages** populate a template with representative content.

Foundations (type, color, spacing, grids, imagery rules) are documented separately from that component count. Repeated product cards, sale/new flags and layout variants are instances or variants, not new types. State dependencies and the total, for example: “8 atoms + 10 molecules + 9 organisms = 27 reusable types, plus 1 template and 1 populated page.” Atomic levels organize responsibility; they are not mandatory folders or a rigid atom-first build sequence.

## 3. Derive foundations

**Confirm direction before building.** Present the palette/type/grid/component interpretation with its evidence labels and per-choice recommendations, then wait for a human correction or confirmation — even if nothing is labeled unknown. A confident inference is not approval; corrections revise this interpretation, not just post-build CSS. Small labeled comparison specimens may illustrate a pending choice.

- **Typography:** heading/body/metadata roles, actual families, weights, sizes, line heights, helper styles and a composed reading example.
- **Colors:** role matrix, surface/text/action/border uses, swatches and measured contrast.
- **Spacing:** the repeated spacing scale, margin/padding specimens and vertical rhythm.
- **Layout:** measured content, gutters and responsive grids; retain a suitable existing project grid instead of imposing a framework or a fixed column count.
- **Imagery:** aspect ratios/crops, required alt text, real local photography and media provenance.

Lead with a compact visual overview whose composition follows the presentation reference: a palette-family column beside live typography, controls, forms, spacing and icons. The starter's composition is an example, not a universal consumer layout. Keep framing shell-owned and specimens consumer-owned, with less than150 words of explanation and visible evidence/constraints.

Document **Primitives → Semantic roles → Practical usage → Contrast**. Store primitive families before rendering their ramps; changing visible step count never changes palette values. Read semantic alias declarations from their source, not by matching resolved hex values—equal colors may have different meanings. Keep unmatched colors as named primitives instead of silently recoloring. Show semantic usage and feedback states, not synthetic ramps labeled as extracted palette families. Missing foreground roles remain unspecified.

Use a complete semantic table with alias source, resolved value, use and provenance. Apply the central [presentation-rules.md](presentation-rules.md) contract for technical chips, token-only names, primitive-name-only source and uppercase HEX. Distinguish neutral evidence badges, taxonomy/value chips, higher-emphasis product/status badges, and PASS/FAIL/UNAVAILABLE result badges. Contrast keeps actual pairs, ratios and thresholds visible, with text/icon cues rather than color alone. Token/code names and values use monospace, not the body face.

Replace defaults contradicted by the reference in consumer specimens and Preview. A disclosed sans substitute is allowed when an exact face cannot be recovered; retaining a visibly wrong serif is not. Visually present the few evidence-based headline/body pairing proposals, recommend one, and allow a reversible trial before an explicit user selection. A trial or provisional substitution is not approval; after the human names the selected pairing, update the consumer tokens and remove that consumer's trial plumbing. All displayed catalog values should be read from computed styles so the documentation cannot drift from the specimen. Session-only trial mechanics (OKLCH calculator, edit/apply/reset, revision brief) are documented in [trials-and-feedback.md](trials-and-feedback.md); keep the lifecycle there and keep the approval and token-adoption gates here.

## 4. Derive components and compose the page

Build isolated live specimens for every inventory type and compose organisms/templates from those same implementations and styles. Required component/pattern coverage comes from the inventory. The starter's examples are extension points, not a fixed UI kit and never a scope ceiling.

- Document each type's responsibility, supported visible states, token/style hook, dependencies and evidence status.
- Repeated collections reuse one collection implementation; editorial or commerce size/color variants do not duplicate a type.
- A populated Preview is a page instance. It must show the reference's page regions, hierarchy, density and composition, populated with representative real content and actual imagery.
- No emoji, fake product images, drawn look-alike logos, screenshots-as-pages or text-only substitutes for observed photography. If media cannot be obtained, report that fidelity criterion as failed.
- Reuse existing native controls and forms where suitable. Author project specimens for the controls and interaction states the inventory names; an unrelated full control suite is not mandatory. Every authored control carries visible labels plus the help, required/error, focus, disabled and readonly semantics it provides. Compose those controls into the overview and page, preserving unique IDs and field-local validation. Prototype submission is local-only and says no data was sent; functional-looking controls must actually respond.
- Use a coherent existing icon set or locally acquired Iconify SVGs with license provenance. Keep runtime rendering independent of the icon API; label icon-only actions, hide decorative SVGs from assistive technology, and preserve consumer brand marks.

## 5. Typography and rhythm checks

- Check semantic outline, display scale, body leading, line length, adjacent text-block relationships and narrow-screen wrapping separately.
- Keep documentation headings as the catalog outline; rendered type-class examples may use spans when another page heading would corrupt the outline.
- Separate micro-spacing (control insets, icon/label, help/error and component content gaps) from macro-spacing (containers, sections, templates and header/footer rhythm). Reuse primitive sizes through semantic/component responsibilities; preserve measured exceptions rather than snapping them to an arbitrary grid unless the human authorizes that normalization for the specific case. Check actual specimen and page gaps.
- Product names, prices and actions must not collide; repeated controls align; crops preserve object silhouettes.
- Verify actual token consumption on isolated specimens AND assembled Preview: button block/inline padding, shared radius choices on fields/badges/cards, container gutters, section gaps and footer padding. A declared token is not proof a component uses it; inspect computed styles on the real shared components in both surfaces. Keep measured geometry when replacing literals with aliases, and keep shell tokens independent.

Specimen spacing evidence: the measured micro/macro readouts beside real Atomic specimens follow the binding contract in [agent-authoring.md](agent-authoring.md); keep the detailed measurement rules there. Never count evidence annotations as extra Atomic types.

## 6. Fidelity gate

A run fails reference fidelity when it presents an untouched or merely recolored starter as the consumer design, retains a wrong typeface family, omits observed page regions, replaces domain components with generic cards, uses absent imagery, or counts instances as components. Serving, clicking and navigation working is necessary but does not override a fidelity failure.

Small slices are allowed only when the user explicitly requests that scope. Label them partial and state the uncovered inventory. Deferring extra variants or experiments is different from deferring required reference coverage.

## 7. Grid selection

Follow [grid-systems.md](grid-systems.md) selection order: reuse a suitable existing framework and its actual version/customization first; otherwise propose Bootstrap 5.3-compatible geometry implemented locally without installation; choose custom only when framework geometry does not fit a confirmed requirement. Document content width versus outer margins and compute column width from overall width, column count and gutter. Keep reference geometry distinct from responsive behavior proposed for unseen widths. Apply the selected page grid to all major page regions, and require component outer boxes to use integer spans of that grid while internal control layout stays independent. Breakpoint changes still need explicit human confirmation.

Preserving an existing grid includes its behavior at unrecorded widths: lack of a mobile breakpoint is not authorization to add one. If a recorded grid stays at its reference column count on a phone, preserve it in the review until a responsive change is explicitly approved. Offer the change as a labeled proposal instead of silently replacing the recorded convention.

## 8. Token readiness and later adoption

Keep sandbox tokens authoritative in the authored DTCG sources under `src/tokens/`: primitive raw values, semantic aliases and component aliases, with developer-chrome tokens separate. The compiled CSS is a readout, so read authors for alias provenance and computed styles for consumption. See [build-and-tokens.md](build-and-tokens.md) for the compile contract. On new projects inspect existing frameworks, control implementations, token ownership and icon conventions first; preserve suitable ones. The standalone starter is not permission to overwrite them.

Before handoff, record token source paths, palette anchors, semantic/component mappings, typography/spacing/radius choices, evidence, approval state and unresolved contrast in the existing `reference-analysis.md`. After explicit design approval **and** authorization to adopt/generate tokens, use kami-design-tokens' Inspect/route brief. Its recorded spec/compiler determine actual mapping; values not expressible in that contract remain named unresolved mappings, not invented spec fields or a lossy “successful” export. Until then do not create a managed token tree, wire application styles or bypass audit.

Verify real viewport pixels and overlay geometry, not fitted screenshots: collapsing developer navigation may free space, but must not scale the Preview. Guidelines follow actual columns/gutters and do not change layout or intercept input; the page guide is one continuous measured layer with no text inside the page. Check stored primitives, semantic aliases, Forms, micro/macro spacing and real interactions in catalog and Pages; a token declaration or copied specimen alone is not proof.
