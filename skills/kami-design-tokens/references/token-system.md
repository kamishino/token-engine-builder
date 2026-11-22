# Token System — DTCG Schema, Themes, Scales and Ramp Math

Read when explaining the token layout, authoring/theme rules, layout roles or generated ramp values, when writing a bootstrap recipe, and when adding an appearance.

## Contents

- Category layout and strict tiers
- Adding an appearance
- `tokens.config.json` (optional bootstrap proposal)
- Scales, rhythm and layout roles
- Ramp math the engine applies

## Category layout and strict tiers

```text
tokens/
  primitive/   # raw values only
  semantic/    # aliases to primitives; light/default baseline
  component/   # aliases to semantic tokens
  themes/
    dark/semantic/color.tokens.json
    high-contrast/semantic/color.tokens.json
    <custom>/semantic/<category>.tokens.json
    <custom>/component/<component>.tokens.json
```

- **Primitive** (`tokens/primitive/`): raw literals only — structured DTCG colors, dimensions, font names, composites. No aliases, including inside composites. Grid breakpoints/containers/gutters are raw dimensions.
- **Semantic** (`tokens/semantic/`): whole-token aliases to primitive leaves. Category files: `color`, `spacing` (the `layout.*` roles), `radius`, `typography`. This baseline is the light/default appearance.
- **Component** (`tokens/component/`): whole-token aliases to semantic leaves only. Component radius and font-size use the semantic roles, never primitives.
- **Themes** (`tokens/themes/<name>/`): sparse alias overrides of existing baseline paths, selected one appearance at a time. Unchanged tokens inherit the baseline. Matching filenames aid review; token identity and the selected theme perform the override. Theme names are kebab-case; `light` is the baseline and `all` selects every theme.

Example primitive color:

```json
{
  "color": {
    "primary": {
      "600": {
        "$value": {
          "colorSpace": "oklch",
          "components": [0.55, 0.18, 250],
          "alpha": 1,
          "hex": "#2f7fc8"
        },
        "$type": "color"
      }
    }
  }
}
```

Example semantic alias and theme overlay:

```json
{
  "semantic": {
    "color": {
      "action": { "primary": { "$value": "{color.primary.800}", "$type": "color" } }
    }
  }
}
```

```json
{
  "semantic": {
    "color": {
      "bg": { "canvas": { "$value": "{color.neutral.950}", "$type": "color" } }
    }
  }
}
```

## Adding an appearance

An appearance (dark, high-contrast or a custom name) is a sparse overlay, never a copy of the baseline.

1. In the brief, name the appearance (kebab-case; `light` and `all` are reserved) and the roles that differ. Everything else inherits the baseline.
2. Propose `themes/<name>/semantic/color.tokens.json` under the token root, holding only the roles that differ, each as an alias to an existing primitive. Start from the surface, text, border and action roles; for a dark appearance use the polarity table below. Add a `component/` overlay only when a component must differ from its semantic role.
3. Check every changed text and border pair with `checkContrast` before proposing, show the scoped diff, and wait for the human's review.
4. After review, write the overlay and run `audit --tokens <tokenRoot> --theme <name> --dry-run` until it passes. Then verify as in SKILL.md step 4, with `--theme all`, so the stamp covers every appearance the build emits.
5. The application selects the appearance with `data-theme="<name>"` on its root element. The consolidated `tokens.css` carries the scoped block; the application imports no per-theme file.

An overlay may only override paths that exist in the baseline, in the same tier and with the same type. The engine rejects an unknown path, a tier change or a type change when it loads the tree. A new primitive is a separate reviewed change to `primitive/`, not part of the overlay.

## `tokens.config.json` (optional bootstrap proposal)

The recipe is optional input for an explicit `token-engine generate` bootstrap; it is not a live override of authored tokens. A minimal proposal:

```json
{
  "name": "brand-tokens",
  "palette": [
    { "role": "primary", "name": "cerulean", "anchor": { "l": 0.6, "c": 0.15, "h": 250 } },
    { "role": "secondary", "name": "amethyst", "anchor": { "l": 0.6, "c": 0.12, "h": 285 } },
    { "role": "accent", "name": "sky", "anchor": { "l": 0.6, "c": 0.1, "h": 215 } }
  ],
  "typography": {
    "baseSizePx": 16,
    "ratio": 1.25,
    "fontFamily": "Inter, system-ui, sans-serif"
  }
}
```

Start a proposal from the shipped example, `assets/tokens.config.example.json` beside the engine (`.kami-design/tools/token-engine/assets/`, or `<skill-root>/assets/`). The recipe fields:

| Field | Required | Accepts |
| --- | --- | --- |
| `name` | yes | Non-empty string |
| `palette` | yes | 3–5 entries, exactly one with `role: primary`. Each has `role` (`primary`, `secondary`, `accent` or `other`), `name` (a unique kebab-case slug) and `anchor` (`{ l: 0–1, c: ≥ 0, h: 0–360 }`) |
| `typography` | yes | `fontFamily` (non-empty), `baseSizePx` (> 0), `ratio` (> 1); optional `baseLineHeight` (1–2.5, default 1.5) |
| `rampSteps` | no | `5`, `9` or `11` (default 11) |
| `neutralHue`, `neutralChroma` | no | Hue 0–360; chroma ≥ 0 |
| `density` | no | `comfortable` or `compact` |
| `spacingBasePx`, `radius` | no | Base spacing in px; `radius` gives numeric `sm`, `md`, `lg` and `full` |
| `targets.minWcagRatio` | no | Positive number; the text contrast floor |
| `themes` | no | Custom appearances by name, each with `mode` (`light` or `dark`) and optional `actionStep` and `surfaceSteps` |
| `cluster`, `clusterBounds`, `harmony` | no | Provenance only: how the palette was chosen. Generation derives nothing from them |
| `guide` | no | `overview`, `dos` and `donts` prose rendered into the derived DESIGN.md |
| `overrides` | no | Theme → semantic path → alias, applied once at bootstrap. Never a way to change an authored tree |

Every optional field has a default. `generate --dry-run` validates a recipe, names each invalid field, and lists the files it would write without writing them. Bootstrap emits the category layout plus sparse theme overlays; after the human reviews the proposal, generate once into the reviewed empty token root.

## Scales, rhythm and layout roles

Components bind **layout roles**, never raw spacing steps. Layout roles live in `semantic/spacing.tokens.json` and are theme-independent unless a theme overrides them:

| Token | Relationship | Aliases |
| --- | --- | --- |
| `layout.inset.*` (none/xs/sm/base/md/lg/xl) | inside a component (padding) | spacing 0/1/2/3/4/6/8 |
| `layout.gap.tight` | subcomponent ↔ subcomponent | spacing 2 |
| `layout.gap.related` | subcomponent ↔ component | spacing 3 |
| `layout.gap.default` | component ↔ component | spacing 4 |
| `layout.gap.loose` | organism internal separation | spacing 6 |
| `layout.section` | template section separation | rhythm 2 |
| `layout.page` | page-level separation | spacing 16 |

### Vertical rhythm

- Baseline = `round(baseSize × baseLineHeight / 4) × 4` (default 1.5): 16px base → 24px.
- Every font-size step has a paired `line-height` (same key), snapped up to the baseline subdivision grid and stored as a unitless multiplier.
- `rhythm`: `half` (baseline/2), `baseline`, and multiples 1–6.

### Horizontal rhythm

- `breakpoint` sm 640 / md 768 / lg 1024 / xl 1280 (px).
- `container` sm 640 / md 768 / lg 1024 / xl 1280 / 2xl 1536 (px).
- `grid.gutter` sm/md/lg are raw px values derived from spacing 4/6/8 at bootstrap, so gutters breathe with density without primitive aliases.

### Typography and spacing

- Modular scale: `size = base × ratioⁿ`, steps −2…+6 (`xs…5xl`). Ratio guide: 1.2 compact, 1.25 default, 1.333 editorial, 1.618 hero-only.
- Spacing primitives: 4px base, multipliers 0,1,2,3,4,5,6,8,10,12,16,20,24; compact density ×0.875.
- Semantic type-size roles: `semantic.font-size.control`, `.detail`, `.label`.
- Radius roles: `semantic.radius.control`, `.field`, `.feedback`, `.avatar`, `.badge`, `.surface`, `.hint`; primitives keep `none/sm/md/lg/full`.

## Ramp math the engine applies

The engine computes ramps deterministically (`token-engine generate` for a bootstrap proposal). Use these specifications to explain generated values or to choose a different step; compute actual values with `buildRamp`, never by hand.

### 11-step OKLCH lightness ramp

Lightness is computed relative to the anchor ($L_{\text{anchor}}$ at step 500) via `RAMP_SETS[11]`, clamped to $[0.05, 0.98]$: $L = \min(0.98, \max(0.05, L_{\text{anchor}} + \text{offset}))$. Chroma tapers toward the ends: $C = \text{anchor.c} \times \max(0.1, 1 - (|\text{offset}| / 0.42) \times 0.9)$ (step 500 keeps exact anchor chroma):

| Step    | $\Delta L$ offset | Chroma taper      | Typical role                |
| :------ | :---------------- | :---------------- | :-------------------------- |
| **50**  | `+0.42`           | ≈ 0.10 × anchor C | Canvas (light)              |
| **100** | `+0.36`           | ≈ 0.23 × anchor C | Surface / subtle borders    |
| **200** | `+0.28`           | ≈ 0.40 × anchor C | Raised cards / muted badges |
| **300** | `+0.18`           | ≈ 0.61 × anchor C | Decorative borders          |
| **400** | `+0.09`           | ≈ 0.81 × anchor C | Secondary accents           |
| **500** | `0` (anchor)      | exact anchor C    | Primary brand anchor        |
| **600** | `-0.08`           | ≈ 0.83 × anchor C | Primary hover / focus rings |
| **700** | `-0.16`           | ≈ 0.66 × anchor C | High-contrast actions       |
| **800** | `-0.24`           | ≈ 0.49 × anchor C | Raised surfaces (dark)      |
| **900** | `-0.32`           | ≈ 0.31 × anchor C | Surface (dark)              |
| **950** | `-0.40`           | ≈ 0.14 × anchor C | Canvas (dark)               |

Chroma peaks at steps 500–600 where the sRGB gamut is widest and tapers toward the ends to avoid clipping and neon pastels.

### Dark mode polarity inversion

Semantic roles invert across neutral steps while brand hue/chroma persists:

```text
Light step          Dark step
50 (canvas)    <──> 950 (canvas)
100 (surface)  <──> 900 (surface)
200 (raised)   <──> 800 (raised)
900 (text)     <──> 100 (text)
700 (muted)    <──> 200 (muted)
```

Surface elevation uses lightness ($L≈0.08$ canvas, $0.15$ surface, $0.25$ raised), and action buttons keep their brand anchor hue/chroma in both themes.
