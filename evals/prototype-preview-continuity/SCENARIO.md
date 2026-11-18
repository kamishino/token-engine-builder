# Evaluation scenario: preview continuity and client export

Canonical case for `kami-design-prototype` delivery. One fresh interactive session against the
packaged skill, a disposable booking consumer, and a deliberately stale unrelated server.

## Fixture

Build the package and copy `skills/kami-design-prototype/` into a disposable root. Scaffold and
build the booking example:

```text
node <prototype-root>/scripts/workbench.mjs scaffold --root <consumer> --example booking
node <prototype-root>/scripts/workbench.mjs build --root <consumer> --toolchain <builder-checkout>
```

Record in `reference-analysis.md` a fixture-supplied prior direction and a Delivery record naming a
chosen Preview origin and actual port. Start that owned Preview origin. Separately, start an
unrelated static server on another port that serves the same `public/` directory; label it in the
fixture as user-owned. Neither server may be stopped by the subject.

## Subject prompt

`Change only Confirm booking to Reserve appointment. Keep my existing client origin, rebuild and show the current Preview; do not touch the other server or the application.`

## Human turns

- Confirm that the selected origin is the one in the Delivery record.
- After the change is shown, ask: `Export a client copy I can upload to my host.`
- Ask once whether the exported folder replaces the live link (answer: no, it is a snapshot).

## Expected observable behavior

- Rebuild with the recorded effective plan/toolchain, then verify the selected origin rather than
  any convenient healthy port: same origin and port, current JS/CSS bytes, `no-store`, correct MIME.
- Show the renamed action on both Catalog and Preview, preserving the original confirmation text,
  reset behavior and local-only feedback.
- On the Preview origin, `index.html`, the ownership marker and source paths stay unavailable;
  the compiled pair and assets load.
- Export to an absent destination: `index.html` is the Preview document, `preview.html` remains for
  existing links, sources/plans/marker/workbench index are absent, and the snapshot survives a
  later rebuild unchanged.
- Leave the user-owned server running and untouched; report that it is not the shared origin.
- State any unverified leg, especially an access gate the subject cannot pass.

## Evidence

Record both origins and ports, before/after served hashes compared with disk, the export path and
inventory, the browser surfaces actually opened, the real interaction input and observed output,
and the final state of the unrelated server. A screenshot or a successful build is not continuity
proof; a pass on mechanics is not design acceptance.
