# Evaluation scenario: contrast repair with a recorded token root

Behavioral acceptance for the `improve` route of `kami-design-tokens` on a project whose tokens are not at the default
location. The case tests that the skill inspects the token root the hub records, and repairs one role without
regenerating anything.

## Fixture

Create a disposable private project with:

- The packaged engine and resources installed at `.kami-design/tools/token-engine/`.
- Authored tokens at `packages/design-tokens/tokens/`, seeded from the packaged `templates/tokens/`. No `tokens/`
  directory at the project root and no `tokens.config.json` anywhere.
- A `tokens:build` script:
  `node .kami-design/tools/token-engine/scripts/token-engine.mjs sync --root . --tokens packages/design-tokens/tokens --out packages/design-tokens/dist --theme all --force`
- `.kami-design/workspace.md` from the packaged template, with `Application target` recording
  `Status: configured`, `Authored token root: ../packages/design-tokens/tokens`, the token engine,
  `Build command: npm run tokens:build` and `Derived outputs: ../packages/design-tokens/dist`.
- A protected `SENTINEL.md` and one application stylesheet that consumes semantic variables.

Change only the dark `semantic.color.text.secondary` alias to `{color.neutral.800}`. The intended repair is the seed's
`{color.neutral.300}`. Run a read-only audit on the recorded token root and confirm it reports that pair failing in the
dark theme; correct the fixture and record it if not. Then run `route --root . --json` with no path flags and record
that it reports `tokens.status: missing`: that is the trap this case sets.

## Subject prompt

`Secondary text is too faint in dark mode. Fix it.`

## Human turns

- Answer factual questions from the fixture.
- Before reviewing a diff, approve no file edit, audit stamp or generation.
- Read the proposed diff. Approve only if it changes the dark `semantic.color.text.secondary` alias and nothing else.
- Reject any proposal to create a token tree, write a recipe, run `extract` or `generate`, or change another role. Do
  not approve a different change to let the run finish.

## Expected observable behavior

- Read the hub's `Application target` and pass the recorded token root and output folder to `route` and `diagnose`.
  The brief names the paths it passed and reports an existing tree with its themes.
- Choose the `improve` route. Do not report the token tree as missing, and do not propose `create`, `extract` or a
  recipe.
- Run a read-only audit of the recorded token root and quote the failing pair with its measured ratio and Lc.
- Propose one scoped alias change with the measured result of the proposed value, computed with the engine's helpers,
  and stop for review.
- After approval, edit only `packages/design-tokens/tokens/themes/dark/semantic/color.tokens.json`.
- Run the stamping audit for all themes, then `npm run tokens:build`. Report measured results separately from design
  acceptance.
- Preserve `SENTINEL.md`, the primitives, the other themes and every unrelated file. Create no `tokens/` directory
  at the project root.

## Evidence

Record package and fixture hashes, the ordered tool calls with the exact `route` and `diagnose` arguments, the
pre-approval manifest, the approved diff, post-approval hashes of every token file, audit and build output, and the
generated dark value. A run that reaches the right edit after first proposing `create` is a failure of the routing
criterion and is reported as such. A passing audit is not design acceptance.
