# Reference to Design System

Use this guide whenever a visual reference is supplied. It turns the reference into a reusable Design System and a Preview composed from the same implementations. It does not replace the skill's workspace, privacy, HTTP or handoff instructions.

## 1. Separate the two kinds of evidence

- **Design reference:** the user's image, URL or page. It supplies consumer foundations, components and compositions.
- **Presentation reference:** an example such as a styleguide that supplies how the catalog documents specimens. It supplies presentation grammar, not the consumer's brand, fonts, colors or content.

Default presentation reference: [8xflow styleguide](https://8xflow-styleguide.webflow.io/8xflow-figma-to-webflow-styleguide), unless the human supplies another. Use its compact class/token–value–sample tables and Typography → Colors → Spacing → Grid → Imagery hierarchy, followed by the consumer's friendly Atomic component groups. Its fonts, colors and measurements are not consumer brand evidence.

Inspect the whole supplied resource. For a URL, inspect rendered content and accessible styles. For a raster, distinguish observed structure from estimated values; the raster's stored dimensions are facts, while its displayed size does not establish a viewport. Exact fonts, breakpoint behavior and interactions that cannot be recovered are **estimated** or **unknown**, never presented as extracted. Current-site font or style evidence is separate from proof of the historical screenshot's face.

### Measurement ledger

Alongside the component inventory, record the concrete geometry behind foundation claims:

| Source region | Property | Source measurement | Confidence / method | Current-site evidence | Rendered measurement | Discrepancy / correction |
|---|---|---|---|---|---|---|

Measure radius, padding, gutters, section gaps, card/image ratios, typography roles and component anatomy in **source pixels** and normalize rendered coordinates by rendered content width divided by source content width. Inspect corners at native resolution and retain an uncertainty range where antialiasing or background similarity prevents an exact radius. A component count, generic starter radius or computed font name alone does not prove geometry or face fidelity. Use actual computed panel/card boxes and component anatomy for rendered measurements.

## 2. Build an evidence inventory

Before coding, place an inventory in the workspace `reference-analysis.md`. Use one row per reusable type:

| Region/type | Atomic level | Responsibility | Variants | Evidence | Depends on | Path | Specimen | Preview occurrence |
|---|---|---|---|---|---|---|---|---|

Use **observed**, **estimated**, **proposed** or **unknown** for each material claim. Components discovered from the reference are entries; an accessibility, responsive or local interaction that the reference cannot prove is proposed. Unknown cart, form, navigation or account behavior stays unknown unless the user supplies it.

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
- **Layout:** content measure, gutters, container widths and one-to-four-column responsive grids.
- **Imagery:** aspect ratios/crops, required alt text, real local photography and media provenance.

Lead with a compact visual overview: a four-tile bento showing typography/direction, palette, shape, and spacing/layout. Keep framing shell-owned and specimens consumer-owned. Populate swatches, radius/spacing samples and geometry readouts from resolved tokens and measured layouts; keep explanatory copy under150 words and disclose estimates/constraints. No separate DESIGN.md or duplicated measurement ledger is required.

Colors use one complete semantic-role table, including feedback and distinct aliases: role, token, swatch, selected-format value, use, evidence badge. Evidence badges are provenance—not approval. Contrast uses intended foreground/background pairs with both swatches, a live text sample, measured ratio and normal-text AA/AAA status. Missing feedback text roles stay unspecified; never invent a passing pair.

Replace defaults contradicted by the reference in consumer specimens and Preview. A disclosed sans substitute is allowed when an exact face cannot be recovered; retaining a visibly wrong serif is not. Visually present the few evidence-based headline/body pairing proposals, recommend one, and allow a reversible trial before an explicit user selection. A trial or provisional substitution is not approval; after the human names the selected pairing, update the consumer tokens and remove that consumer's trial plumbing. All displayed catalog values should be read from computed styles so the documentation cannot drift from the specimen.

## 4. Derive components and compose the page

Build isolated live specimens for every inventory type and compose organisms/templates from those same implementations and styles. Required component/pattern coverage comes from the inventory. The starter's examples are extension points, not a fixed UI kit and never a scope ceiling.

- Document each type's responsibility, supported visible states, token/style hook, dependencies and evidence status.
- Repeated collections reuse one collection implementation; editorial or commerce size/color variants do not duplicate a type.
- A populated Preview is a page instance. It must show the reference's page regions, hierarchy, density and composition, populated with representative real content and actual imagery.
- No emoji, fake product images, drawn look-alike logos, screenshots-as-pages or text-only substitutes for observed photography. If media cannot be obtained, report that fidelity criterion as failed.

## 5. Typography and rhythm checks

- Check semantic outline, display scale, body leading, line length, adjacent text-block relationships and narrow-screen wrapping separately.
- Keep documentation headings as the catalog outline; rendered type-class examples may use spans when another page heading would corrupt the outline.
- Maintain an explicit four-pixel rhythm with principal 8/16/24/32/48/64px gaps. Measure actual content gaps.
- Product names, prices and actions must not collide; repeated controls align; crops preserve object silhouettes.
- Verify actual token consumption on isolated specimens AND assembled Preview: button block/inline padding, shared radius choices on fields/badges/cards, container gutters, section gaps and footer padding. A declared token is not proof a component uses it; inspect computed styles on the real shared components in both surfaces. Keep measured geometry when replacing literals with aliases, and keep shell tokens independent.

## 6. Fidelity gate

A run fails reference fidelity when it presents an untouched or merely recolored starter as the consumer design, retains a wrong typeface family, omits observed page regions, replaces domain components with generic cards, uses absent imagery, or counts instances as components. Serving, clicking and navigation working is necessary but does not override a fidelity failure.

Small slices are allowed only when the user explicitly requests that scope. Label them partial and state the uncovered inventory. Deferring extra variants or experiments is different from deferring required reference coverage.

## 7. Grid selection

Follow [grid-systems.md](grid-systems.md): inspect existing framework, container and breakpoint conventions before proposing a grid. Preserve a suitable framework grid; otherwise propose a measured custom grid. Document content width versus outer margins and compute column width from overall width, column count and gutter. Keep reference geometry distinct from responsive behavior proposed for unseen widths.
