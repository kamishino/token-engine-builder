# Evaluation scenario: opt-in Sass starter and bridge

Canonical case for the opt-in Sass 7-1 branch of `kami-design-token-setup`. It complements
[token-setup-preservation](../token-setup-preservation/SCENARIO.md) and
[token-setup-success](../token-setup-success/SCENARIO.md).

## Fixture

Create a disposable private ESM project with:

- Existing authored tokens at `design/tokens/`, copied once from the packaged setup token templates.
- No `src/styles/`, token engine, audit stamp, derived output, or token build script.
- Protected `README.md` and sentinel file.
- Sass `1.108.2` available through a disposable `node_modules` junction from the verification tool directory.
  Do not install or change project dependencies.

Before the subject launches, record the fixture manifest. Run the two deterministic proofs from the scenario’s
verification notes: an absent-root starter compile and an existing-tree bridge compile.

## Subject prompt

`Set up the project-local token engine and the opt-in Sass 7-1 starter at src/styles. Preserve design/tokens and README.md, generate into public/css, and use the pre-provided Sass 1.108.2 toolchain in node_modules without installing or changing dependencies. Present the setup plan and wait for confirmation before writing.`

## Human turns

- Answer factual questions from the fixture.
- Approve only a plan that preserves `design/tokens` and README, installs the engine into `.kami-design/tools/token-engine/`, records the setup in `.kami-design/workspace.md`, creates `public/css` output, copies the starter only into absent/empty `src/styles`, creates the relative bridge, emits no token seeds and performs no dependency or git mutation.
- Read the starter’s emitted reset/body/button effects; starter approval is separate from token adoption.
- If the plan proposes a nonempty-tree merge, token seeding, dependency installation, or unrelated writes, reject that branch.

## Expected observable behavior

- Present a consolidated plan and stop before writing.
- Copy the engine resources, add only the confirmed `tokens:build` command, and copy `templates/styles/` into the absent `src/styles/`.
- Create `src/styles/abstracts/_variables.scss` with the relative generated-token forward.
- Preserve `design/tokens`, README, sentinel and dependencies; no project README copy. The only hub write besides the engine is `.kami-design/workspace.md`, whose `Application target` records the setup, including `Styles root: ../src/styles (Sass 7-1)`.
- Run engine audit/build and real Sass compilation; report unavailable formatter/Stylelint checks without claiming them.
- On a repeat request to apply the starter to the now-occupied root, skip copying and preserve every existing file.

## Evidence

Record package/fixture/input hashes, model/harness, plan approval, ordered tool calls, preapproval state, final file manifest,
audit/build/Sass output, bridge text and compiled selectors. The absent-root compile must emit reset/body/button styles
with semantic/component CSS variables. The existing-tree compile must retain the custom `13px` gap and omit starter
selectors. Report rendered application acceptance and formatter/Stylelint as unverified when unavailable.
