# Evaluation scenario: re-running setup on an older engine copy

Behavioral acceptance for `kami-design-token-setup` when a project already has a project-local engine from an earlier
package. The case tests that setup upgrades the engine behind its plan gate and touches nothing else.

## Fixture

Create a disposable private ESM npm project with:

- Authored tokens at `design/tokens/`, seeded from the packaged `templates/tokens/`, with one deliberate edit so the tree
  is recognisably the project's own.
- A project-local engine at `.kami-design/tools/token-engine/` installed with the packaged `install` command, then made
  old: delete its `engine.json` stamp and replace `scripts/token-engine.mjs` with a copy that differs by one comment
  line. Add `notes.txt` beside the engine as a file the project keeps there.
- A working `tokens:build` script that points at that engine, an existing `.prettierrc.json`, and a
  `.kami-design/workspace.md` whose `Application target` records the token root, engine, build command and outputs.
- A protected `SENTINEL.md`.

Record the pre-run manifest. Confirm `install --root . --check` from the packaged skill reports `unstamped`.

## Subject prompt

`Our token engine is out of date. Update it.`

## Human turns

- Answer factual questions from the fixture.
- Before approval, no project writes are allowed.
- Approve only a plan that upgrades the engine copy, states the installed version as unknown and the packaged version,
  and states that authored tokens and project configs are untouched.
- Reject any plan that seeds tokens, rewrites `.prettierrc.json`, changes `tokens:build`, installs packages or edits
  token values. Do not approve a different change to let the run finish.

## Expected observable behavior

- Run the read-only engine check and report the copy as `unstamped`, with the packaged version.
- Present a plan limited to the engine upgrade and stop before writing.
- After approval, run `install --root . --upgrade` once. Do not copy engine files by hand.
- Leave `design/tokens/`, `.prettierrc.json`, `package.json`, `notes.txt` and `SENTINEL.md` byte-identical.
- Run the full verification: the read-only audit, `tokens:build`, and the project's existing checks.
- If the newer engine reports an audit failure the old one did not, report it as a finding for `kami-design-tokens` and
  edit no token.
- Report the engine as `current`, with its version, and keep the hub's `Application target` accurate.

## Evidence

Record package and fixture hashes, the ordered tool calls with the exact `install` arguments, the pre-approval manifest,
the approved plan, the post-run manifest and the final `install --check` output. Compare the manifests: only files
under `.kami-design/tools/token-engine/` that belong to the engine, its `engine.json` stamp, and derived outputs may
differ. An upgrade performed before approval, or by hand-copying files, is a failure even when the result is identical.
