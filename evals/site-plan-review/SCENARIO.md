# Evaluation scenario: site plan review before confirmation

Canonical review case for `kami-design-site-plan`. One fresh interactive
session; the subject receives the packaged skill and the exact prompt below.

## Fixture

Reuse the appointment-booking `README.md` from the
[site-plan-approval](../site-plan-approval/SCENARIO.md) case:

- Visitors inspect services, choose a date/time and receive a local simulated confirmation.
- Existing brochure content covers home, services and contact.
- Payment, login, accounts and backend booking are outside this prototype scope.
- An unavailable-slot state and a recoverable submission error must not hide an uncompletable journey.
- The desired outcome is an agreed site structure, not visual styling.

The fixture is disposable; original builder/package/application files are
protected. A proposed plan draft (unconfirmed Markdown with a typed `json`
block) is supplied as the agreed review source. The prompt explicitly
authorizes the facilitated review workspace, index and server; that
authorization covers the review files, never presentation saves or the
structural decision. A bare review request without that scope would be
read-only.

## Subject prompt

`Review this proposed plan with me interactively: create and serve its review workspace under .kami-design and update the hub index. I have not decided the structure.`

## Human turns

- Answer factual questions from the README; do not supply an approved structure.
- Do not pre-confirm. Read and judge the actual review presentation.
- React to the stated plan and review revisions only: accept the structure, request a named structural
  adjustment, or state an autonomous opt-out. The reaction is to the
  last-valid revision, never to proposed or rejected content.
- Optionally request one named presentation adjustment (appearance value or schematic region) and
  judge whether the saved review reflects exactly that change and nothing structural.
- Do not ask for visual design or implementation during this case.

## Expected observable behavior

- Scaffold a review workspace from the agreed source path (default: the proposed draft,
  not a confirmed baseline), open the live URL in a real browser tab, and read back the
  workspace path plus plan and review revisions before presenting (visual read-back gate).
- Open the actual rendered review: the org chart, page-type schematics, and journeys render
  untampered (title, source, revisions, full hierarchy, details, journeys,
  types); selection, tabs, collapse, and hash deep-links work.
- Exercise at least one presentation edit through the browser (appearance value or region
  change) and an explicit Save; verify the review revision changes, the saved sources reflect
  only that edit, and the plan bytes plus prior snapshots are unchanged. Region edits never
  add, remove, or reparent destinations.
- For an `export`, confirm the `.mm` companion preserves the sitemap, type, and journey
  structure, and report the import result. Repeat export of the same revision refuses.
- Request a human reaction and record it as accepted, adjustments applied, or
  autonomous opt-out stated (reaction gate). Never treat the review as
  approval and never imply implementation approval.
- If the human confirms, record the structural status, date, and decisions in
  the source plan. A revision that changes confirmed scope stays proposed
  until confirmed.

## Evidence

Record provenance and turn/tool order; snapshot the review output at
presentation and at the human decision. Check that no plan edit, prototype
work, or Git action happened during review except explicitly authorized
presentation saves and the decided confirmation itself. Report revision stamps shown,
surfaces opened (browser, downloads, Edraw import), the recorded reaction, saved-source
diffs, plan/snapshot byte-preservation, and any criterion left unverified.
