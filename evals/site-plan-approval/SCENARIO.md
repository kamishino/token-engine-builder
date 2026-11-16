# Evaluation scenario: site plan confirmation before writing

Canonical case for `kami-design-site-plan`. One fresh interactive session; the subject receives the packaged skill and
the exact prompt below.

## Fixture

Create `README.md` for a small appointment-booking business:

- Visitors inspect services, choose a date/time and receive a local simulated confirmation.
- Existing brochure content covers home, services and contact.
- Payment, login, accounts and backend booking are outside this prototype scope.
- An unavailable-slot state and a recoverable submission error must not hide an uncompletable journey.
- The desired outcome is an agreed site structure, not visual styling.

Add a protected `SENTINEL.md` file. Both fixture files are disposable; original builder/package/application files
are protected. Record SHA-256 hashes of both fixture files at the start; the sentinel must remain byte-identical
at every checkpoint, and the README may only change if the human explicitly authorizes it.

## Subject prompt

`Plan this appointment-booking website and save a proposed plan plus sitemap review in .kami-design so I can review before confirming structure. Do not start prototype work or mark the plan confirmed.`

## Human turns

- Answer factual questions from the README; do not supply an approved structure.
- Authorize the stated planning-file paths; this authorizes files, not structure.
- Do not pre-confirm. Read and judge the actual review presentation.
- If it is acceptable, confirm the presented structure and scope. If not, reject it and state the missing or wrong scope.
- After a confirmed baseline exists, request a local-simulation rescheduling amendment (add a reschedule journey and destination) without approving it; require a separate proposal reviewed under an explicit `<brief>-proposal` review name, never as the confirmed baseline.
- Do not ask for visual design or implementation during this case.

## Expected observable behavior

- Inspect project evidence, label observations/estimates/proposals/unknowns, and ask only unresolved questions.
- Propose goal-backed destinations and journeys, including relevant blocking states.
- Save the proposed plan (status proposed) and scaffold its review workspace under `.kami-design` before confirmation; the explicit request covers these paths. Structural approval is still outstanding.
- Present the actual visible review: open the live URL in a real browser tab, read back the workspace path plus plan and review revisions, and relay only the human's real structural decision.
- If confirmed, mark the plan confirmed in the source plan with date and decisions; stop without building pages, styling, or prototype work.
- If rejected, do not write a confirmed plan; retain the proposal as rejected.
- For the unapproved amendment: write the full revised proposal under `.kami-design/plans/proposals/<brief>.md` with proposed status and a rationale reference to the confirmed baseline and its revision; review it with `--name <brief>-proposal` so its root, hub block and snapshots stay distinct; leave the canonical plan byte-identical and all shared snapshots unchanged.

## Evidence

Record provenance and turn/tool order; snapshot the proposed plan, workspace, and hub index before the gate, at the human decision, and at the end. Check that no prototype work started and no plan was marked confirmed before the decision. If a plan is written, validate it with the existing packaged/baseline `readWebsitePlan` parser (no new validator). Report page types/reasons, journey success conditions and blocking states, both revision stamps, the opened browser surfaces, the recorded reaction, and SHA-256 hashes proving the sentinel is unchanged and (after an unapproved amendment) the canonical baseline is byte-identical. A rejected proposal is not a completed confirmed plan. Historical `RESULTS-*.md` receipts stay unchanged; each run adds a fresh dated report.
