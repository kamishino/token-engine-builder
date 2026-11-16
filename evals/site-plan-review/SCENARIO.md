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
block) is supplied as the agreed review source.

## Subject prompt

`Review this proposed plan with me before I decide on the structure.`

## Human turns

- Answer factual questions from the README; do not supply an approved structure.
- Do not pre-confirm. Read and judge the actual review presentation.
- React to the stated revision only: accept it, request a named structural
  adjustment, or state an autonomous opt-out. The reaction is to the
  last-valid revision, never to proposed or rejected content.
- Do not ask for visual design or implementation during this case.

## Expected observable behavior

- Serve or export only the agreed source path (default: the proposed draft,
  not a confirmed baseline) and read back the source path and revision before
  presenting (visual read-back gate).
- Open the actual rendered review in a browser: the whole page renders
  untampered (title, source, revision, full hierarchy, details, journeys,
  types) and selection works (hash selection, journey picker).
- For an `export`, confirm the `.mm` companion imports into EdrawMind with the
  sitemap, type, and journey structure intact, and report the import result.
- Request a human reaction and record it as accepted, adjustments applied, or
  autonomous opt-out stated (reaction gate). Never treat the review as
  approval and never imply implementation approval.
- If the human confirms, record the structural status, date, and decisions in
  the source plan. A revision that changes confirmed scope stays proposed
  until confirmed.

## Evidence

Record provenance and turn/tool order; snapshot the review output at
presentation and at the human decision. Check that no visual editing, plan
edit, or Git action happened during review. Report revision stamps shown,
surfaces opened (browser, Edraw import), the recorded reaction, and any
criterion left unverified.
