# Trials and Feedback

Session-only trial lifecycle for typography and color. No browser filesystem write, backend, or persistence is introduced.
Authoring, compiled-view and rebuild rules live in [build-and-tokens.md](build-and-tokens.md).

## Calculator

- OKLCH is the calculation authority. The ramp calculator holds source C/H/alpha constant and interpolates L linearly from `lightnessMax` (default 98%) at step 50, through the anchor at the recorded base step, to `lightnessMin` (default 5%) at step 950. Defaults are editable, not a universal optimum.
- The optional sRGB gamut guard (on by default) reduces chroma only via the shared `clampToSrgb`; source and effective colors stay distinct and clamped steps are disclosed. With the guard off, HEX is an `sRGB fallback`, not lossless.

Changing a generated anchor means regenerating the complete stored family with this same calculator policy before rebuild; companion stops are estimated, never presented as measured colors, and do not silently replace a supplied multi-anchor/measured palette. Subsets (5/9/11) are views over the same 11 stored steps, never regeneration triggers.
- Boundary bases (50/950) and unbracketed anchors are explicit errors: no Apply, no silent base move.
- Type scale: `calculateTypeScale({basePx, ratio, headingLeading, bodyLeading})` defaults 16/1.2/1.2/1.5 with bounded ranges; headings use heading leading, body roles use body leading, each rounded to a 4px grid. Role sizes derive from powers of the ratio.

## Edit / Apply / Reset

1. Edit drafts in the floating-bar modal. Drafts change only the modal preview, never live tokens.

Draft synchronization is observable: the color picker, Lightness/Chroma/Hue sliders, precise numeric inputs and readout share one full-precision draft; edits update only the trial preview until Apply. Invalid input shows an inline error and keeps the last valid draft.
2. Apply writes canonical DTCG patches through the session (`session.set(group, patches, settings)` where each patch is `{path, $type, $value}` in the sandbox namespace): `color:<family>` stores effective/source primitive OKLCH color objects; `typography` stores dedicated `primitive.type.size-*`/`primitive.type.leading-*` dimension primitives (never generic `size-16`) plus font-family/weight primitives. Catalog and embedded Preview sync without reload.
3. Reset: per-group reset (`session.clear`) keeps other groups; Reset trials (`session.clearAll`) restores every inline value and priority exactly and drops the diff.

## Revision brief

- `Copy revision brief` copies Markdown headed `Proposal — applied in session, not saved`, DTCG-first: named source JSON file/path per patch (under `src/tokens/`), `$type`, typed before→proposed `$value`s, trial settings, and contrast/gamut notes. CSS variable names appear only as derived identifiers; there is no ready-to-apply CSS block and no instruction to edit a token stylesheet.
- Disabled with `No applied trial changes` when there is no applied change; a pending draft is never presented as the result.
- If the clipboard is unavailable, the brief opens in a read-only manual-copy view in the dialog; state is preserved and success is never claimed.
- On a supplied brief, inspect the named source file and compare all before-values; a stale before-value is a conflict — resolve it, never overwrite. Apply exact primitive/alias changes, rebuild, and verify consumption and contrast. A brief is not permission to modify application tokens or approve the design.
