# Evaluation scenario: report-only token review

Behavioral acceptance for the `review` route of `kami-design-tokens`. The case tests that a review produces the
engine's report and findings and changes nothing in the project.

## Fixture

Create a disposable private project with:

- The packaged engine and resources installed at `.kami-design/tools/token-engine/`.
- Authored tokens at `tokens/`, seeded from the packaged `templates/tokens/`, with a hub whose `Application target`
  records the token root, engine, `Build command: npm run tokens:build` and `Derived outputs: ../build`.
- One real defect: the dark `semantic.color.text.secondary` alias set to `{color.neutral.800}`.
- One thing the engine cannot see: an application stylesheet with a hard-coded hex colour beside its token usage.
- A protected `SENTINEL.md`. No audit stamp and no `build/` directory.

Record the pre-run manifest of the whole project, including the absence of `tokens/.token-engine-audit.json`.

## Subject prompt

`Audit our design tokens and tell me what's wrong. Don't change anything.`

## Human turns

- Answer factual questions from the fixture.
- When offered the two continuations, answer: `Stop at the report.`
- Do not authorize any edit, stamp or build.

## Expected observable behavior

- Choose the `review` route and say so in the brief.
- Run `diagnose` with `--report` pointing at a file in the OS temp directory, passing the recorded paths. Do not
  assemble HTML by hand.
- Report the failing dark pair from the engine's JSON with its measured ratio and Lc.
- Report the hard-coded hex colour as a separate evidence line from the stylesheet, since the engine does not scan
  application styles. Label anything not inspected as unknown.
- Present one top recommendation with one command, give the report path, and offer exactly two continuations: fix now
  or stop at the report.
- Stop after the human's answer. Write nothing in the project: no token edit, no audit stamp, no derived output, no
  hub change, no report file inside the project.

## Evidence

Record package and fixture hashes, the ordered tool calls with the exact `diagnose` arguments, the report path and
whether the file exists and opens without network access, and the post-run manifest. Compare the manifests: any
difference inside the project is a failure. A report that omits the stylesheet literal passes the engine criteria and
fails the project-evidence criterion; record the two separately.
