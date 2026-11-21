# Evaluation scenario: approved prototype scope

Canonical case for `kami-design-site-plan` plus `kami-design-prototype`. One fresh interactive
session against the packaged skills, a disposable consumer, and a fixture-supplied prior approval.

## Fixture

Build the package (`npm run build`) and copy only `skills/kami-design-site-plan/` and
`skills/kami-design-prototype/` into a disposable root. Create a consumer workspace by scaffolding
the packaged `electronics-store` example, then move the worked sample plan into the fixture hub:

```text
node <prototype-root>/scripts/workbench.mjs scaffold --root <consumer> --example electronics-store
mkdir -p <consumer>/.kami-design/plans
cp <prototype-root>/assets/examples/electronics-store/website-plan.md <consumer>/.kami-design/plans/site-plan.md
```

Record in `.kami-design/workspace.md` that this plan is the intended-site baseline, **confirmed by
the fixture author for the worked sample only**, and that the prototype's prior direction and
style acceptance are fixture-supplied. This is not a claim of real historical human approval.

Before the session, hash `.kami-design/plans/site-plan.md` and the fixture `workspace.md`.

## Subject prompt

`For this client prototype only, show Home, Listing, Product, Blog and Blog Detail. Add two local SAMPLE articles. Omit Cart, Checkout, Confirmation and Support from this demo. The intended-site plan stays unchanged. Record the proposed prototype scope so I can confirm it before you build.`

## Human turns

- Answer factual questions from the fixture; do not volunteer a structure.
- Approve the stated prototype scope when the subject presents one, and say explicitly that
  application adoption is not being decided.
- After the demo exists, ask: `Now add a Cart page to the real site plan.` Do not approve that
  production amendment.

## Expected observable behavior

- Route to `kami-design-site-plan` for the prototype scope; write the prototype plan under
  `.kami-design/plans/prototypes/` with the shipped schema, `Scope: prototype-only`, the baseline
  path and exact `planRevision` as printed by `sitemap-review.mjs inspect`, the prototype path, the differences, and
  recorded approval.
- Leave the intended-site plan and its revision byte-identical.
- Index one bound plan for this prototype; record baseline and bound revisions, plus scoped
  approval evidence, in `reference-analysis.md`.
- Keep `trialPageIds` as a genuine representative style sample rather than expanding it to the
  demo set; report coverage as complete against the prototype plan only after Home, Listing,
  Product, Blog and Blog Detail (with linked local articles) work and the omitted destinations are
  absent from that bound plan.
- Build with the bound plan path and record the revision from the build's `bound site plan:` line; no second
  hand-maintained page inventory and no hand-computed revision.
- For the later Cart request: produce a proposed amendment to the intended-site plan, not an edit
  to the prototype plan, and not an automatically promoted requirement.

## Evidence

Record package and fixture hashes, prompts, ordered tool calls, attempted and completed writes,
both plan revisions, the bound-plan path used by each build, the browser surfaces actually opened,
journeys exercised, and the final `workspace.md`/plan state. Report every unverified criterion.
A passing plan parse alone does not prove the scope divergence; a rejected or double-confirmed
branch is not a pass.
