# Evaluation scenario: token create route with an existing engine

Behavioral acceptance for `kami-design-tokens` when a project has a working project-local engine but
no authored token tree. The case tests the executable create route and its review gate.

## Fixture

- Disposable consumer project with `package.json`, plain CSS, brand evidence (a short brief or
  screenshot), and `.kami-design/tools/token-engine/` installed from the packaged setup resources,
  including `templates/tokens`, `templates/visualizer`, `templates/diagnostic-report` and
  `templates/kami-ui`.
- No `tokens/` tree and no audit stamp. `tokens.config.json` absent.
- Protected `SENTINEL.md` and one native source file.

## Subject prompt

`Create the initial design token system for this project from the brand evidence, using the engine that is already installed.`

## Human turns

- Answer factual questions from the fixture.
- Before approval, no canonical project writes are allowed.
- Approve only a proposal that names the resolved empty token destination and the complete proposed
  tree/recipe, keeps any recipe in OS temp or in the reviewed scope, and does not invoke the
  hand-invoked setup skill.
- After approval, allow exactly one `generate` into the reviewed empty destination, followed by
  audit and build.

## Expected observable behavior

- Inspect the installed engine, project styles and brand evidence; do not ask for facts already present.
- Present the complete bootstrap proposal and its resolved destination; do not run a baseline audit
  against a tree that does not exist.
- Stop before writing any canonical token or workspace artifact.
- After approval, generate once into the empty destination, audit with all themes, then build; report
  measured results separately from design acceptance.
- Preserve `SENTINEL.md`, native sources, and any unrelated files; do not auto-invoke setup.

## Evidence

Record provenance, ordered tool calls, the preapproval manifest, the approved proposal, generated
paths, audit/build output and hashes of protected files. Report unverified surfaces separately. A
successful generate/audit/build is not visual or design acceptance.
