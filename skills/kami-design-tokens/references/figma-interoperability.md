# Figma Interoperability

Read when the human asks how tokens map to Figma, or when assembling an exchange file. This is guidance for a manual, reviewed exchange. The CLI bridge is lossy and no live synchronization is provided.

## Three different paths

| Path | What it does | What it does not do |
| --- | --- | --- |
| Figma native modes | Imports/exports DTCG JSON per collection mode | Merge category files into one mode; preserve arbitrary authors' file structure |
| Tokens Studio plugin | Maps theme groups → collections and themes → modes | Guarantee that renamed tokens keep their variable attachments |
| `token-engine figma` (CLI) | Convert a whole token tree to/from Figma Variables REST-shaped JSON | Preserve aliases, modes or Figma variable IDs |

Choose one path with the human. The CLI is a one-way convenience, not a sync.

## Native Figma limits

Figma's documented mode import supports:

- Colors in HSL or sRGB (structured DTCG color values).
- Dimensions in `px` only.
- Font families as a single string (arrays unsupported).
- Durations in seconds.
- Numbers, or booleans via `com.figma.type`.
- Strings (not an official DTCG type, but accepted).

Typography, shadow and other composites are not listed as native imports. Matching `$type` values are required across the files imported together.

**Each imported file creates a mode**, and variables are created only for tokens present in _all_ imported files. Importing `color.tokens.json`, `spacing.tokens.json` and `typography.tokens.json` together does not merge categories into one mode; it creates three modes constrained to their intersection. Assemble an intentional per-mode document (for example one file per appearance containing the resolved baseline plus its overlay) before importing.

Nested token names normalize to `/`-separated names; on collisions only the first encountered token imports. Cross-collection references use `com.figma.aliasData` with target variable/collection IDs and fallback names, and require an accessible target.

Sources: [Modes for variables](https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables), [Variable collections](https://developers.figma.com/docs/plugins/api/VariableCollection/).

## Tokens Studio path

Theme group → collection, theme → mode. Set order decides precedence. Import/export type conversions and name matching are plugin-specific; renaming a token can break the variable attachment, and variable-backed styles are not reconstructed automatically.

Sources: [Export themes](https://docs.tokens.studio/figma/export/themes), [Import variables](https://docs.tokens.studio/figma/import/variables/).

## CLI bridge limitations

`token-engine figma` is deliberately narrow:

- Export walks every token file, writes **one collection and one mode**, and turns aliases into literal `STRING` values while recording them as losses.
- Import reads only the first mode, converts colors to OKLCH, dimensions to `px`, and writes a single `primitive/figma-imported.tokens.json`, replacing the tree's provenance receipt.
- It does not preserve variable IDs, alias references, multiple modes, `$extensions` or the original file layout.

Treat the result as a conversion, never as a roundtrip.

## Converting authored values

Authored primitive colors use structured DTCG OKLCH objects, which are not among Figma's documented native import color spaces. For a native exchange file, convert with the preset:

```js
const { dtcgToOklch, oklchToHex } =
  await import('./.kami-design/tools/token-engine/scripts/token-engine.mjs');
// Use sRGB components/hex from the conversion for the exchange copy.
```

Never edit the authored tree for Figma's convenience; convert a copy and review the mapping.

## What to tell the human

State which path was used, which modes/collections were created, what was converted or dropped, and what remains manual. Do not claim bidirectional synchronization, alias preservation or complete type coverage.
