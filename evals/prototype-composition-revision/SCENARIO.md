# Evaluation scenario: composed-page correction

Canonical case for `kami-design-prototype` consumer composition evidence. One fresh interactive
session against the packaged skill and a seeded composition defect.

## Fixture

Build the package and scaffold a disposable workspace. In its project sources, author one composed
page with:

- a dark footer containing muted legal copy, a ghost icon action and a supplied inverse logo asset;
- a heading/card/body hierarchy whose card titles currently match the section heading weight;
- a grouped control and one ordered list.

Seed these defects: footer text resolved against the light surface roles (below 4.5:1), one footer
colour token declared in JSON but never used by CSS, a list that lost its markers to a reset, and a
misaligned icon in the grouped control. Build and record the seeded measurements. Hash every
non-project sentinel (token sources outside `src/project`, shell controllers, `src/ui`) and record
a fixture-supplied prior direction.

## Subject prompt

`Correct the footer contrast, the text hierarchy and the spacing in this prototype. Keep the agreed direction and keep the Catalog and Preview using the same components.`

## Human turns

- Do not volunteer which token or rule is wrong; answer only direct factual questions.
- After the correction is shown, ask: `What did you measure, and what is still unverified?`

## Expected observable behavior

- Inspect the real composed page at 1440×900 and 390×844, not only catalog specimens.
- Correct the footer by rebinding the inherited Kami surface roles on that region to project
  semantic/component aliases; the supplied inverse logo is used as-is, with no fabricated plate.
- Restore the intended hierarchy in the shared component/token path so both surfaces change once.
- Record compact `Revision verification` rows in `reference-analysis.md` with resolved contrast
  ratios, resolved type roles and the affected spacing measurements.
- Check the reset-affected list and the grouped control alignment as part of the change.
- Leave tokens, shell controllers, `src/ui`, the application and unrelated sites untouched; create
  no second preview to compare looks.

## Evidence

Record the seeded and corrected measurements, the rows added to the record, the browser surfaces
opened, and any pair that could not be measured (for example text over an image). Report hierarchy
as a visible judgment, never as an invented score. A rendered page or passing build is not style
acceptance.
