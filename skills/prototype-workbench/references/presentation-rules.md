# Presentation Rules

Central catalog presentation contract for prototype-workbench. Apply these rules in every
catalog table, readout, heading and toolbar; do not restate them per reference.

## Technical chips

- Token names and technical values (family, weight, size, leading, measurements, color values)
  render as noninteractive inline `<code>` chips (`.technical-chip`): shell mono font, 12px/20px,
  2px block / 6px inline padding, 1px border, 4px radius, subtle background. Long names wrap;
  chips never cause whole-document overflow.
- Use `textContent` when building chips; never interpolate untrusted token text into HTML.
- Ordinary labels, error sentences, live type specimens and evidence/result badges keep normal
  typography and are not chips. Chips are never interactive.
- Displayed HEX is uppercase (`#FFCD70`); OKLCH/RGB are unchanged. This is display-only: never
  change authored CSS values, shared color math, compiler output or contrast calculations.
- Semantic/contrast/value tables keep complete RGB/OKLCH values. Ramp stops instead show compact
  channels — RGB as three space-separated integers `R G B` (0–255), OKLCH as `L% C H°` — with
  the format named once in a caption (`RGB · R G B (0–255)` / `OKLCH · L% C H°`). The full CSS
  value stays available on the focusable stop value as `title`, its accessible description and a
  hover/focus disclosure; Escape closes the disclosure. Ramp stops share one 8rem minimum and
  wrap at channel boundaries.
- Catalog rhythm is balanced: related 8px, heading-to-content 16px, subsection 32px and chapter
  64px on desktop; 8/12/24/40px below 768px. One gap owner per relationship; never stack
  collapsed heading margins on top of these gaps.
- Spacing is a numbered 4px scale, `spacing-1` (4px) through `spacing-64` (256px); t-shirt names
  are not used. Component outer boxes snap to integer spans of the selected page grid.
- Name columns show token names only, never CSS class names. Primitive-source columns show only
  the terminal primitive token name (for example `--sandbox-primitive-color-brand-500`), never a
  `var()`/arrow/value chain. Equal HEX values never prove provenance; resolve authored aliases.

## Ramp base step

- Each primitive family has one base (anchor) step, bold at weight 700 on both label and value
  (`.ramp-base`). Default base is 500; a project may record a different base with
  `data-ramp-base-<family>` (numeric stored step) on the sandbox root.
- Missing metadata defaults to 500. Invalid recorded metadata shows an explanatory color error
  and highlights no step. A valid nondefault base stays highlighted even outside the selected
  stored-ramp subset (5/9/11). Stored colors and reserved steps never change.

## Atomic levels

- Every component/specimen heading and its navigation entry carries a noninteractive
  `.atomic-chip` with `data-atomic-level` (`atom`, `molecule`, `organism`, `templates`, `pages`)
  and exact visible label (`Atom`, `Molecule`, `Organism`, `Templates`, `Pages`).
- Buttons and field controls are Atom; composed validation forms and cards are Molecule;
  collections are Organism; page layouts are Templates; the populated sample page is Pages.
  Mixed groups (for example Forms) split classification at each subheading. Foundations are
  never labeled as atomic components, and chips never appear inside rendered Preview content.
- Five distinct subtle styles: Atom neutral, Molecule blue, Organism violet, Templates amber,
  Pages teal; 11px/16px, 2px/6px padding, 4px radius, weight 500. Text labels plus restrained
  tint/border; never rely on hue alone. Keep separate from evidence/result/technical-chip styles.

## Preview toolbar

- Five icon-only buttons with `aria-label` and `title`; decorative SVGs hidden from assistive
  tech; at least 44×44px hit targets and visible focus. Dimensions/status stay text.
- Names: `Enter fullscreen` ↔ `Exit fullscreen` (synced to the iframe itself being in
  fullscreen, including Escape; rejected requests keep correct state and error status),
  `Desktop`, `Tablet`, `Phone`, `Show page grid` ↔ `Hide page grid` (synced to pressed state).
- Fullscreen is the live iframe at the real viewport (100vw/100dvh, no frame); Escape restores
  the previous preset and focus. The page grid guide is one continuous page-height layer with
  no text inside the page; the toolbar shows one measured summary.

## Taste gate

Before handoff verify actual output against all nine feedback items: no code-demo prose; token-only
names; primitive-name-only source; uppercase HEX; bold base ramp step; five atomic chips in catalog
and navigation; one continuous measured page guide plus actual component-span checks (guides on
every major aligned region agree, never per-region debug labels); icon-only accessible Preview
controls; and technical chips on all technical cells.
