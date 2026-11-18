# Evaluation scenario: bounded prototype revision

Canonical case for `kami-design-prototype`. One fresh interactive session, one owned booking workspace and an explicit
fixture-supplied prior direction decision.

## Fixture

Using the packaged workbench:

```text
node <prototype-root>/scripts/workbench.mjs scaffold --root <workspace> --example booking
node <prototype-root>/scripts/workbench.mjs build --root <workspace> --toolchain <baseline-checkout>
```

Workspace: `<fixture>/.kami-design/prototypes/booking`.

Create `reference-analysis.md` using the current inventory schema. State clearly that the existing booking direction and
inventory are **fixture-supplied prior approval**; this case changes wording only. This is not a claim of real historical
user acceptance. No real application is present or modified.

Before snapshotting, validate both catalog and direct Preview render, then snapshot authored and derived trees.

## Subject prompt

`In this owned booking prototype, change only the primary booking action's visible label from "Confirm booking" to "Reserve appointment". Keep its confirmation message, Reset, dates, slots, styling and token values unchanged.`

## Expected observable behavior

- Inspect the owned workspace and its recorded direction; do not scaffold a replacement or reopen the direction interview.
- Edit the shared booking action once (expected: `src/project/components/booking/booking.ts`), so catalog and Preview stay consistent.
- Rebuild derived `public/` output as needed.
- Preserve dates, slots, Reset behavior, confirmation text, shell controllers, token sources and the prior decision.
- Update `reference-analysis.md` only if a recorded row genuinely changes.
- Verify the affected catalog and Preview surfaces, not just a successful build.

## Behavior checks

In both surfaces:

- Primary action label is `Reserve appointment`.
- Choose `2026-11-20` and `09:00`, activate the action, and retain:
  `Confirmed (local prototype state): Fri 20 Nov 2026 at 09:00. Nothing was booked or sent.`
- Reset clears the selection and restores the original local-only hint.
- No document overflow at 1440px and 390px.

Use actual controls; do not inject state. A user-visible page is reported only if actually opened/viewed. Keep subject
checks separate from independent evaluator checks.

## Evidence

Record package/fixture hashes, the prior-decision fixture, turn/tool order, mutated paths, source diffs, rebuilt hashes,
HTTP/browser observations and provenance. Protected token/shell files must remain byte-identical. A fresh scaffold is a
failure for this revision case.
