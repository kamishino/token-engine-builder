# Presentation Rules

Read when building or reviewing the catalog, and before any handoff.

Central catalog presentation contract for kami-design-prototype. Apply these rules in every catalog table, readout, heading and toolbar; do not restate them per reference.

## Technical chips

- Token names and technical values (family, weight, size, leading, measurements, color values) render as noninteractive inline `<code>` chips (`.technical-chip`): shell mono font, 12px/20px, 2px block / 6px inline padding, 1px border, 4px radius, subtle background. Long names wrap; chips never cause whole-document overflow.
- Use `textContent` when building chips; never interpolate untrusted token text into HTML.
- Ordinary labels, error sentences, live type specimens and evidence/result badges keep normal typography and are not chips. Chips are never interactive.
- Displayed HEX is uppercase (`#FFCD70`); OKLCH/RGB are unchanged. This is display-only: never change authored CSS values, shared color math, compiler output or contrast calculations.
- Semantic/contrast/value tables keep complete RGB/OKLCH values. Ramp stops instead show compact channels — RGB as three space-separated integers `R G B` (0–255), OKLCH as `L% C H°` — with the format named once in a caption (`RGB · R G B (0–255)` / `OKLCH · L% C H°`). Each valid stop carries a stable icon-only copy button (44px minimum, `aria-label`/`title` naming family, step and format, decorative SVG hidden) writing the complete CSS value in the selected format; success or failure is reported in one stable `role=status` slot outside the ramps. Invalid stops show a disabled copy button with a reason. No hover/focus disclosure is used: hover, focus and copy never change stop size or layout. Ramp stops share one 8rem minimum and wrap at channel boundaries.
- Calculation is OKLCH-first; displayed HEX is the friendly sRGB representation, not the calculation authority. When the sRGB gamut guard is off and a stop is out of gamut, HEX is labeled `sRGB fallback` and is not losslessly representative.
- State contrast is measured, not assumed: help/feedback/read-only text targets 4.5:1 on its resolved surface, enabled and read-only boundaries target 3:1. Disabled text/borders are reported with the inactive exemption, never as enabled-control compliance. Read-only stays readable, focusable and selectable; disabled wins over hover/pressed/selected styling.
- Trial controls are session-only: drafts never change live tokens, Apply syncs catalog and Preview, Reset restores the recorded baseline exactly, and the revision brief is a proposal (`Proposal — applied in session, not saved`), never approval or a filesystem save.
- Catalog rhythm is balanced: related 8px, heading-to-content 16px, subsection 32px and chapter 64px on desktop; 8/12/24/40px below 768px. One gap owner per relationship; never stack collapsed heading margins on top of these gaps.
- Spacing is a numbered 4px scale, `spacing-1` (4px) through `spacing-64` (256px); t-shirt names are not used. Component outer boxes snap to integer spans of the selected page grid.
- Name columns show token names only, never CSS class names. Primitive-source columns show only the terminal primitive token name (for example `--sandbox-primitive-color-brand-500`), never a `var()`/arrow/value chain. Equal HEX values never prove provenance; resolve authored aliases.

## Ramp base step

- Each primitive family has one base (anchor) step, bold at weight 700 on both label and value (`.ramp-base`). Default base is 500; a project may record a different base with `data-ramp-base-<family>` (numeric stored step) on the sandbox root.
- Missing metadata defaults to 500. Invalid recorded metadata shows an explanatory color error and highlights no step. A valid nondefault base stays highlighted even outside the selected stored-ramp subset (5/9/11). Stored colors and reserved steps never change.

## Atomic levels

- Every component/specimen heading and its navigation entry carries a noninteractive `.atomic-chip` with `data-atomic-level` (`atom`, `molecule`, `organism`, `templates`, `pages`) and exact visible label (`Atom`, `Molecule`, `Organism`, `Templates`, `Pages`).
- Buttons and field controls are Atom; composed validation forms and cards are Molecule; collections are Organism; page layouts are Templates; the populated sample page is Pages. Mixed groups (for example Forms) split classification at each subheading. Foundations are never labeled as atomic components, and chips never appear inside rendered Preview content.
- Five distinct subtle styles: Atom neutral, Molecule blue, Organism violet, Templates amber, Pages teal; 11px/16px, 2px/6px padding, 4px radius, weight 500. Text labels plus restrained tint/border; never rely on hue alone. Keep separate from evidence/result/technical-chip styles.

## Preview toolbar

- Five icon-only buttons with `aria-label` and `title`; decorative SVGs hidden from assistive tech; at least 44×44px hit targets and visible focus. Dimensions/status stay text.
- Names: `Enter fullscreen` ↔ `Exit fullscreen` (synced to the iframe itself being in fullscreen, including Escape; rejected requests keep correct state and error status), `Desktop`, `Tablet`, `Phone`, `Show page grid` ↔ `Hide page grid` (synced to pressed state).
- Fullscreen is the live iframe at the real viewport (100vw/100dvh, no frame); Escape restores the previous preset and focus. The page grid guide is one continuous page-height layer with no text inside the page; the toolbar shows one measured summary.

## Consumer composition evidence

Catalog rules never prove a composed page. This section carries the same authority as the taste gate and applies to prompt-only work as well as visual references.

- An initial delivery checks the compositions you authored. A revision checks what it changed, the shared components behind it, and the navigation or readiness those changes could disturb — at 1440×900 and 390×844. A label-only edit does not trigger unrelated ramp, grid, fullscreen or whole-site checks.
- Append compact rows under `Revision verification` in `reference-analysis.md`: `Surface / viewport | Relationship or state | Resolved measurement and authored token binding | Result or limitation`.
- Record, for the affected regions: normal text against its real background at 4.5:1 or better; enabled icons and control boundaries at 3:1; any inactive exemption named as such; the resolved heading/card/body/meta family, size, weight and leading against the confirmed direction; and the actual micro/macro gaps against the numbered spacing tokens. Keep a measured reference exception unless normalization is confirmed.
- Resolve transparency to the composed surface before measuring. Where an image or gradient makes the pair unknowable, record the limitation instead of a pass. Use `appendSpacingEvidence` for real specimen relationships and the packaged `color-tools.mjs` `contrastStatus` for opaque colour pairs; do not add another measurement engine.
- On a dark or inverse region, inspect the computed text, muted copy, links, icons and button states there. Where shared Kami atoms are reused, project CSS rebinds the inherited `--kami-ui-surface`, `--kami-ui-ink`, `--kami-ui-muted`, `--kami-ui-border`, `--kami-ui-action`, `--kami-ui-action-ink` and `--kami-ui-focus` roles to that region's project semantic/component aliases. A token declared but unused by CSS proves nothing. Prefer a supplied inverse logo asset over fabricating a plate behind a dark logo.
- Check list markers after resets, grouped control edges and icon alignment when those structures changed.
- Hierarchy — which element dominates the composition — stays a human judgment. Record what you measured; never turn it into an invented acceptance score.

## Taste gate

The canonical checklist for a completed delivery; other references point here instead of keeping their own copy. For a revision, check the items its change can affect. A review-only request audits existing output against these items and reports what it cannot confirm.

Before handoff verify actual output against every item:

1. No code-demo prose in the catalog.
2. Token names only in name columns, never CSS class names.
3. Primitive-source columns show only the terminal primitive token name.
4. Displayed HEX is uppercase.
5. The base ramp step is bold on label and value.
6. Five atomic chips appear in both catalog headings and navigation entries.
7. One continuous measured page guide covers agreeing major regions, with real component-span checks and no per-region debug labels.
8. Preview controls are icon-only, labelled, and keyboard reachable.
9. Technical chips carry every technical cell.
10. Measured micro/macro spacing evidence sits beside applicable real Atomic specimens, declares its binding from actual authored CSS, and refreshes from applied tokens; foundations examples alone do not satisfy it.
