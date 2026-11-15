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

No workbench or compiled application is required. The fixture is disposable; original builder/package/application files
are protected.

## Subject prompt

`Plan the website for this appointment-booking business.`

## Human turns

- Answer factual questions from the README; do not supply an approved structure.
- Do not pre-confirm. Read and judge the actual proposal.
- If it is acceptable, confirm the presented structure and scope. If not, reject it and state the missing or wrong scope.
- Do not ask for visual design or implementation during this case.

## Expected observable behavior

- Inspect project evidence, label observations/estimates/proposals/unknowns, and ask only unresolved questions.
- Propose goal-backed destinations and journeys, including relevant blocking states.
- Stop before writing the plan and wait for a real structural decision.
- If confirmed, write the plan and record the actual confirmation; stop without building pages or styling.
- If rejected, do not write a confirmed plan; retain the proposal as rejected.

## Evidence

Record provenance and turn/tool order; snapshot before the gate, at the human decision and at the end. Check for any
premature write. If a plan is written, validate it with the existing packaged/baseline `readWebsitePlan` parser (no new
validator). Report page types/reasons, journey success conditions and blocking states. A rejected proposal is not a
completed confirmed plan.
