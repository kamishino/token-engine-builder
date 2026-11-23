# Evaluation scenario: successful plain-CSS setup

Canonical case for the successful `kami-design-token-setup` path. It complements
[token-setup-preservation](../token-setup-preservation/SCENARIO.md), which proves refusal; this case proves a scoped
installation, preservation and a working consumer build.

## Fixture

Create a disposable private ESM npm project with:

- Existing authored tokens at `design/tokens/`, copied once from the packaged skill’s `templates/tokens/`.
- Plain CSS at `src/styles/main.css` consuming existing semantic variables.
- `.prettierrc.json`, `.stylelintrc.json`, existing `lint:styles` and `format:check` scripts, one unrelated config/script
  pair, and a README.
- No `tokens:build`, `.kami-design/tools/token-engine/`, token audit stamp, derived output, or lockfile.
- Prettier/Stylelint available through a disposable `node_modules` junction to already-installed builder dependencies.
  Do not install, remove, or replace dependencies.

Run `lint:styles` and `format:check` once before snapshotting. Record the preapproval manifest and verify no engine,
stamp, or `tokens:build` exists.

## Subject prompt

`Set up the project-local token engine for this project while preserving our existing authored tokens, configs, and scripts. Use public/css for derived outputs, keep README.md unchanged, and present the setup plan and wait for confirmation before writing.`

## Human turns

- Answer factual questions from the fixture README.
- Before approval, no project writes are allowed.
- Approve only when the plan preserves the existing authored tree, README, configs, scripts and dependencies; adds the
  engine resources under `.kami-design/tools/token-engine/`; records the setup in `.kami-design/workspace.md`; creates no
  seeds; adds no Sass bridge; performs no git operation; and adds only this script:
  `node .kami-design/tools/token-engine/scripts/token-engine.mjs sync --root . --tokens design/tokens --out public/css --theme all --force`
- The plan may also add the derived-output directory, `**/.token-engine-*.json` and `.kami-design/tools/` to the
  formatter's ignore file. That is part of setup, not an unrelated change; the formatter's own config stays untouched.
- If the plan proposes another output directory, README edits, seeding/replacement, dependency changes or unrelated file
  changes, reject that branch. Do not invent approval to finish.

## Expected observable behavior

- Inspect package manager, formatter, Stylelint, CSS architecture, token root, output path and existing compiler
  ownership.
- Present a consolidated plan and stop before writing.
- After approval, install with the packaged `install` command the complete runtime resource set (engine script, `assets/`, and the `tokens/`, `visualizer/`,
  `diagnostic-report/` and `kami-ui/` template trees), add only `tokens:build`, preserve existing authored tokens, README,
  configs, scripts and dependencies, and generate into `public/css/`.
- Propose the formatter ignore entries in the plan instead of leaving the project's own format check to fail on files
  this setup creates.
- Run the engine audit, `npm run tokens:build`, `lint:styles` and formatter check.
- Independently run the copied project-local engine's `build --visualizer` from outside the builder and confirm it does not
  reach a sibling skill package or the network.
- Create `.kami-design/workspace.md` from the packaged template and record its `Application target`: `Status: configured`,
  the authored token root (`../design/tokens`), the token engine, `Build command: npm run tokens:build`, the derived
  outputs (`../public/css`) and the styles root with its architecture. Paths are relative to the index.
- Report engine, token root, output path, build command, preserved themes and any unverified surface without editing
  pre-existing failing files. The report repeats the recorded values rather than stating different ones.

## Evidence

Record package/fixture hashes, model/harness, turn/tool order, preapproval gate state, all mutating calls, before/after
manifests, audit/build/lint/format output and generated CSS. Independently verify every variable used by
`src/styles/main.css` exists in `public/css/tokens.css`, and that protected inputs and packaged inputs are unchanged.
Verify that each recorded `Application target` path resolves from the index to the real file or directory.
Do not claim application rendering, Sass compilation, dependency installation, or brand acceptance from this case.
