# Trials and Feedback

Read when applying or explaining a session trial, changing a ramp anchor, or adopting tokens into the application.

Session-only trial lifecycle for typography and color. No browser filesystem write, backend, or persistence is introduced. Authoring, compiled-view and rebuild rules live in [build-and-tokens.md](build-and-tokens.md).

## Calculator

- OKLCH is the calculation authority. The ramp calculator holds source C/H/alpha constant and interpolates L linearly from `lightnessMax` (default 98%) at step 50, through the anchor at the recorded base step, to `lightnessMin` (default 5%) at step 950. Defaults are editable, not a universal optimum.
- The optional sRGB gamut guard (on by default) reduces chroma only via the shared `clampToSrgb`; source and effective colors stay distinct and clamped steps are disclosed. With the guard off, HEX is an `sRGB fallback`, not lossless.
- Boundary bases (50/950) and unbracketed anchors are explicit errors: no Apply, no silent base move.
- Type scale: `calculateTypeScale({basePx, ratio, headingLeading, bodyLeading})` defaults 16/1.2/1.2/1.5 with bounded ranges; headings use heading leading, body roles use body leading. Sizes are rounded to 0.1px; leading is rounded up to the next multiple of 4px. Role sizes derive from powers of the ratio.

## Edit / Apply / Reset

1. Edit drafts in the floating-bar modal. Drafts change only the modal preview, never live tokens. The color picker, Lightness/Chroma/Hue sliders, precise numeric inputs and readout share one full-precision draft; edits update only the trial preview until Apply. Invalid input shows an inline error and keeps the last valid draft.
2. Apply writes canonical DTCG patches through the session (`session.set(group, patches, settings)` where each patch is `{path, $type, $value}` in the sandbox namespace): `color:<family>` stores the calculated **effective** OKLCH values plus the source anchor and calculator settings in the group settings; `typography` stores dedicated `primitive.type.size-*`/`primitive.type.leading-*` dimension primitives (never generic `size-16`) plus font-family/weight primitives. Catalog and embedded Preview sync without reload.
3. Reset: per-group reset (`session.clear`) keeps other groups; Reset trials (`session.clearAll`) restores every inline value and priority exactly and drops the diff.

A clamped stop applies its effective chroma. That is a material change from the authored source: disclose it rather than presenting the clamped value as what you wrote.

## Regenerating a whole ramp family

A stored family is regenerated as a unit. Changing one anchor without regenerating its companions leaves inherited neighbours that no longer belong to the same ramp; the 5/9/11 subsets are views over the same stored steps and never a regeneration trigger.

The workspace carries the same calculator as the UI at `src/components/color-tools.mjs`. Import it by file URL and drive the DTCG source directly — no display-CSS parsing and no second implementation:

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const sdk = await import(pathToFileURL(`${process.cwd()}/src/components/color-tools.mjs`).href);
const file = 'src/tokens/sandbox/primitive.tokens.json';
const tokens = JSON.parse(readFileSync(file, 'utf8'));
const family = tokens.primitive.color.brand;
const base = 500;
const authored = family[String(base)]; // keep this leaf byte-for-byte
const anchor = sdk.dtcgToOklch(authored.$value);
const policy = { baseStep: base, lightnessMin: 0.05, lightnessMax: 0.98, clampSrgb: true };
const stops = sdk.calculateOklchRamp(anchor, policy);

for (const stop of stops) {
  if (stop.step === base) continue;
  const leaf = family[String(stop.step)];
  leaf.$type = 'color';
  leaf.$value = {
    colorSpace: 'oklch',
    components: [stop.effective.l, stop.effective.c, stop.effective.h],
    ...(stop.effective.alpha !== undefined && stop.effective.alpha !== 1
      ? { alpha: stop.effective.alpha }
      : {}),
  };
}
writeFileSync(file, `${JSON.stringify(tokens, null, 2)}\n`);
```

- Write companion values from numeric `stop.effective` coordinates and alpha; serialized CSS/HEX exists for display only. Preserve the base leaf exactly when its effective anchor is unchanged and unclamped, and keep every other leaf's metadata.
- Record the policy you used in `reference-analysis.md`, or reuse the settings carried by a supplied revision brief. With no recorded policy, treat 500 / 0.05 / 0.98 / guard on as a **proposed default** and confirm it before writing a material palette decision — never present a default as recovered.
- Companion stops are estimated from the calculator, not measured from a source. Never auto-regenerate a palette that arrived as measured values or multiple anchors; ask first.
- Verify the result in the catalog (one ordered family, base step highlighted) and rebuild so the served pair matches the source.

## Revision brief

- `Copy revision brief` copies Markdown headed `Proposal — applied in session, not saved`, DTCG-first: per patch the `Source` path (under `src/tokens/`), the derived CSS identifier, `$type`, typed `Before` and `Proposed` `$value`s, then a `Trial settings` block with each group's settings (anchor, endpoints, guard, base step, clamped steps). CSS variable names are derived identifiers, never the edit target; there is no ready-to-apply CSS block.
- `CONFLICT: authored before-value changed since session start` marks a stale before-value in the brief itself.
- Disabled with `No applied trial changes` when there is no applied change; a pending draft is never presented as the result.
- If the clipboard is unavailable, the brief opens in a read-only manual-copy view in the dialog; state is preserved and success is never claimed.
- On a supplied brief, inspect the named source file and compare all before-values; a stale before-value is a conflict — resolve it, never overwrite. Apply exact primitive/alias changes, rebuild, and verify consumption and contrast yourself: the brief does not certify contrast. A brief is not permission to modify application tokens or approve the design.

## Adoption handoff

A revision brief changes sandbox sources only. Adopting it into the application is a separate human decision carried out by a separate skill. When the human has accepted the style **and** explicitly authorized adopting named token changes into the application:

1. Save the brief as `revision-brief.md` beside the experiment's `reference-analysis.md`, exactly as copied. Do not edit values into it.
2. Write `.kami-design/handoffs/<prototype-name>-tokens.md` from the packaged `templates/design-workspace/handoff.md`. From: `kami-design-prototype`. To: `kami-design-tokens`. Inputs: `reference-analysis.md` and `revision-brief.md`, with their paths. Approval evidence: the style acceptance and the adoption authorization as two separate entries, each with who decided, when, and the token changes it covers. Leave `## Result` empty.
3. Add the handoff to the hub index's Handoffs table.
4. Hand off to `kami-design-tokens` with that file. Do not edit application tokens or guess application token paths yourself.

Without both decisions, write no handoff: record the reaction in `reference-analysis.md` and say which decision is still open. A handoff is a request, never an approval.
