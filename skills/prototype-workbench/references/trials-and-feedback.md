# Trials and Feedback

Session-only trial lifecycle for typography and color. No browser filesystem write, backend, or persistence is introduced.

## Calculator

- OKLCH is the calculation authority. The ramp calculator holds source C/H/alpha constant and interpolates L linearly from `lightnessMax` (default 98%) at step 50, through the anchor at the recorded base step, to `lightnessMin` (default 5%) at step 950. Defaults are editable, not a universal optimum.
- The optional sRGB gamut guard (on by default) reduces chroma only via the shared `clampToSrgb`; source and effective colors stay distinct and clamped steps are disclosed. With the guard off, HEX is an `sRGB fallback`, not lossless.
- Boundary bases (50/950) and unbracketed anchors are explicit errors: no Apply, no silent base move.
- Type scale: `calculateTypeScale({basePx, ratio, headingLeading, bodyLeading})` defaults 16/1.2/1.2/1.5 with bounded ranges; headings use heading leading, body roles use body leading, each rounded to a 4px grid. Role sizes derive from powers of the ratio.

## Edit / Apply / Reset

1. Edit drafts in the floating-bar modal. Drafts change only the modal preview, never live tokens.
2. Apply writes through the session (`session.set(group, declarations, settings)`): `color:<family>` stores effective/source primitive OKLCH declarations; `typography` stores dedicated `type-size-*`/`type-leading-*` primitives (never generic `size-16`) plus semantic aliases. Catalog and embedded Preview sync without reload.
3. Reset: per-group reset (`session.clear`) keeps other groups; Reset trials (`session.clearAll`) restores every inline value and priority exactly and drops the diff.

## Revision brief

- `Copy revision brief` copies Markdown headed `Proposal — applied in session, not saved`, with stylesheet path `styles/tokens.css`, page URL, settings, before→proposed declarations plus a ready `.sandbox` block, affected aliases, and contrast/gamut notes.
- Disabled with `No applied trial changes` when there is no applied change; a pending draft is never presented as the result.
- If the clipboard is unavailable, the brief opens in a read-only manual-copy view in the dialog; state is preserved and success is never claimed.
- On a supplied brief, inspect the source file and compare all before declarations; pause only on real conflicts; apply exact primitive/alias changes; verify consumption and contrast. A brief is not permission to modify application tokens or approve the design.
