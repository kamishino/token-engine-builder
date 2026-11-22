# Palette Reference — Structure, Harmonies and Naming

Read when adding or changing palette colors, deriving secondary or accent colors, or naming primitive color keys. Preserve explicit user colors and existing identity. To choose a palette from brand adjectives, see also [palette-from-adjectives.md](palette-from-adjectives.md).

## Palette architecture and harmonies

Read when the palette is being picked or changed, or the human asks for secondary, accent or status colors. This section describes only what the engine implements.

### Foundation: the recorded palette

The spec's `palette` (3–5 entries: exactly one `primary`, plus `secondary`/`accent`/`other`) is the color system. The agent picks each anchor creatively — cluster bounds and the harmony table below are guidance, and deliberate departures are stated in the proposal. `token-engine generate` is deterministic: every palette anchor expands to a ramp at the spec's `rampSteps` (5, 9, or 11; anchor exactly on step 500), keyed by the color's name slug (`color.<slug>.<step>`). Semantic theme files are generated from the role→slug mapping (action roles bind the primary slug; steps chosen by nearest available step). Two constants always exist beside the ramps: `color.white` (oklch 1 0 0) and `color.black` (oklch 0 0 0). The `neutral` ramp stays a functional key (temperature-tinted system gray), as do `white`/`black`/`feedback.*`.

### Harmony methods (creative guidance + extract fallback)

Guidance for proposing secondary/accent anchors, and the exact math `token-engine extract` uses to synthesize a full palette from one extracted candidate. Compute a derived anchor with the engine's `buildHarmony(anchor, method)` helper, which returns the secondary and then the accent; do not rotate hues by hand.

| Method                | Hue offsets  | Chroma factor | Character                              |
| --------------------- | ------------ | ------------- | -------------------------------------- |
| `triadic`             | +120°, +240° | 0.85          | Vibrant, balanced                      |
| `analogous`           | +35°, −35°   | 0.85          | Serene, cohesive                       |
| `complementary`       | +180°        | 1.00          | Punchy focal contrast (secondary only) |
| `split-complementary` | +150°, +210° | 0.90          | Expressive, less tension               |
| `tetradic`            | +90°, +180°  | 0.80          | Rich multi-domain                      |
| `monochromatic`       | 0°           | 0.60          | Restraint, luxury (secondary only)     |

Derived lightness preserves the anchor inside 0.42–0.68; derived chroma is capped at 0.30. Hue wraps modulo 360°. Recording a method in the spec's `harmony` field is provenance only — generate does not derive from it.

### Feedback anchors → ramps

Fixed accessible anchors, each expanded to a ramp at the chosen step count under `color.feedback.<role>.*`:

| Role      | Hue  | Chroma | Lightness |
| --------- | ---- | ------ | --------- |
| `success` | 150° | 0.18   | 0.58      |
| `warning` | 75°  | 0.20   | 0.72      |
| `danger`  | 25°  | 0.22   | 0.52      |
| `info`    | 230° | 0.19   | 0.59      |
| `help`    | 290° | 0.20   | 0.56      |

Bootstrap generates semantic feedback roles per theme as `semantic.color.feedback.<role>.bg` and `semantic.color.feedback.<role>.text` pairs for all five roles (`success`, `warning`, `danger`, `info`, `help`), satisfying canonical contrast pairs during audit.

### Gamut (sRGB safety)

Every generated color is chroma-clamped into the sRGB gamut at generation, and `buildRamp` and `buildHarmony` apply the same clamp: hue and lightness are preserved exactly, chroma is binary-searched down until the color renders in sRGB. An out-of-gamut anchor is clamped with a warning at generate time, and ramp step 500 is the _clamped_ anchor. This keeps the CSS `oklch()` output and the hex fallback in agreement on every display. Wide-gamut (P3) output is a deliberate non-goal of this system — it would be a separate output profile, not a relaxation of the clamp.

## Naming palette colors

Read when naming palette colors. Every palette color becomes a primitive group keyed by its name slug (`color.<slug>.<step>`), so the name is API surface — choose it like one.

### Rules

1. Map each anchor to the nearest name in the [meodai/color-names](https://github.com/meodai/color-names) list: match hue sector first, then lightness/chroma character (a pale blue is a "sky/powder" family name, a deep blue a "navy/midnight" one). The engine ships a curated 144-color subset (12 names per sector across lightness/chroma tiers): call `nearestColorName(anchor)` for the slug. `token-engine extract` uses the same function.
2. Slugify: lowercase, spaces → hyphens, strip everything except `a-z0-9-`. (`Cerulean Blue` → `cerulean-blue`.)
3. Slugs must be unique in the palette; on collision, add a character word (`sky` → `deep-sky`), never a number.
4. Names describe the color, not the role — roles (`primary`, `secondary`, `accent`, `other`) live in the spec's `role` field. A name that only makes sense for one brand ("acme-blue") is wrong; the same anchor in another brand gets the same name.
5. Functional keys are never renamed: `neutral`, `white`, `black`, `feedback.*` stay functional in every system.

### Hue sectors (OKLCH hue → name families)

| Hue     | Sector     | Example name families                  |
| ------- | ---------- | -------------------------------------- |
| 0–15    | red        | scarlet, crimson, brick                |
| 15–45   | orange     | tangerine, amber, rust                 |
| 45–70   | yellow     | saffron, ochre, butter                 |
| 70–100  | chartreuse | lime, pear, olive                      |
| 100–140 | green      | fern, emerald, moss                    |
| 140–170 | teal-green | lagoon (cool side), jade               |
| 170–200 | cyan       | lagoon, aqua, glacier                  |
| 200–230 | blue       | sky, azure, cerulean (deep)            |
| 230–260 | indigo     | cerulean (bright), indigo, navy (dark) |
| 260–290 | violet     | violet, lavender (pale)                |
| 290–320 | magenta    | orchid, fuchsia                        |
| 320–360 | pink       | rose, blush, coral (warm side)         |
