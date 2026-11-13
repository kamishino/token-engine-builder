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
- Names: `Enter fullscreen` ↔ `Exit fullscreen` (synced to actual `document.fullscreenElement`,
  including Escape; rejected requests keep correct state and error status), `Desktop`, `Tablet`,
  `Phone`, `Show page grid` ↔ `Hide page grid` (synced to pressed state).

## Taste gate

Before handoff verify actual output against all nine feedback items: no code-demo prose; token-only
names; primitive-name-only source; uppercase HEX; bold base ramp step; five atomic chips in catalog
and navigation; page-grid region coverage (guides on every major aligned region, not only some
markers); icon-only accessible Preview controls; and technical chips on all technical cells.
