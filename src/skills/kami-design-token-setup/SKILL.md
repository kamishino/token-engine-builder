---
name: kami-design-token-setup
description: 'Install missing design-token prerequisites in a project: the token engine, starter tokens, formatter, Stylelint and optional Sass or Tailwind structure. Hand-invoked only; a project whose token build already works does not need it.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
disable-model-invocation: true
---

# Kami Design Token Setup

Prepare a project so it can audit and compile authored token JSON with one project-local engine, and so `kami-design-tokens` can take over brand work without installing a second compiler. Authored token JSON is the only token authority; the engine audits and compiles it, and `tokens.config.json` is an optional bootstrap proposal, never a live override.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, or writes, and follow it. The human-invoked install gate still precedes all setup operations.

**Before running a command:** state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

## Routes

Steps 1–5 run in order for every setup. Read a reference only when the project reaches it:

| When | Read |
| --- | --- |
| Always, in step 1 | [references/detection-and-defaults.md](references/detection-and-defaults.md): slot detection, package manager precedence, styles-root resolution |
| A compiler already owns production tokens | [references/existing-compiler-cutover.md](references/existing-compiler-cutover.md) |
| A Sass tree exists, or the human asks for the Sass 7-1 starter | [references/sass-7-1-bem.md](references/sass-7-1-bem.md) |
| Biome replaces Prettier | [references/fork-biome.md](references/fork-biome.md) |
| Lightning CSS or PostCSS is requested or detected | [references/fork-css-transformers.md](references/fork-css-transformers.md) |
| ITCSS, Tailwind v4 or SMACSS is requested or detected | [references/fork-css-architectures.md](references/fork-css-architectures.md) |
| The human asks how the tiers map to Fowler's model | [references/fowler-tier-mapping.md](references/fowler-tier-mapping.md) |

## 1. Inspect

- Verify `package.json`; if missing, stop and ask the human to initialize the project.
- Detect the package manager and workspace root. Yarn PnP (`.pnp.cjs`) is unsupported: stop with that recovery.
- Classify each slot with the evidence found: formatter (Prettier or Biome), style linter (Stylelint or none), CSS architecture (Sass 7-1 or a requested alternative), CSS transformer (none by default), token root and derived-output directory, and any existing token compiler or build script.
- Treat Sass as existing only with `.scss` or `sass` evidence. A new Sass 7-1 starter is an explicit architecture choice; an empty styles root is not implicit permission to select it.

**Done when**: every slot is classified with an exact evidence path, and the token root, output directory and existing compiler (if any) are named.

## 2. Confirm the plan

Present one consolidated plan and wait for the human. This is the Gate:

- The engine copy destination `.kami-design/tools/token-engine/` and every source/destination pair.
- Whether token seeds will be created: only when no authored token tree exists.
- The exact `tokens:build` script, preserving existing native token/output paths when they already exist.
- Whether `_variables.scss` gets a relative `@forward` (Sass tree) or no bridge (CSS/Tailwind), and whether the opt-in Sass 7-1 starter will be applied. Starter approval is separate from token-seed approval.
- Packages to install: formatter/linter/CSS architecture only.
- Files created or modified, and a statement that existing unrelated configuration is preserved.
- The hub index `.kami-design/workspace.md`: created from the packaged `templates/design-workspace/workspace.md` when absent, and its `Application target` section updated with the verified paths and build command.
- Non-compiler alternatives only when requested or when detected evidence makes one relevant; do not turn setup into a tool menu.

**Done when**: the human confirms or corrects the plan, and every override is restated in one line before step 3.

## 3. Install and wire

- Copy `<skill-root>/scripts/token-engine.mjs`, `<skill-root>/templates/tokens/`, `<skill-root>/templates/visualizer/`, `<skill-root>/templates/diagnostic-report/`, `<skill-root>/templates/kami-ui/` and `<skill-root>/assets/` into `.kami-design/tools/token-engine/`. Create missing resources; reuse identical ones; if a different tool tree already exists there, stop and ask for a reviewed replacement instead of overwriting it.
- If no authored token tree exists, copy the engine's token templates to the token root.
- Set `tokens:build` to `node .kami-design/tools/token-engine/scripts/token-engine.mjs sync --root . --tokens <tokenRoot> --out <outDir> --theme all --force`. The force refreshes derived outputs only; token sources are never regenerated.
- For any Sass 7-1 tree, ensure `<stylesRoot>/abstracts/_variables.scss` forwards `<outDir>/tokens.scss` through a computed relative path, and keep `_index.scss` forwarding it. Preserve custom authored variables and existing module contents.
- Write the confirmed formatter/linter configs and scripts only when missing, from `templates/configs/` as listed in detection-and-defaults §4, substituting both placeholders.

**Done when**: the engine resources, token inputs and scripts exist, and no pre-existing unrelated file was overwritten.

## 4. Verify

Run from the project root with the detected package manager:

1. `node .kami-design/tools/token-engine/scripts/token-engine.mjs audit --tokens <tokenRoot> --theme all --dry-run` — read-only validation, no stamp.
2. `npm run tokens:build` — audit + compile; confirm the derived CSS, JS/types, docs and `tokens.scss`.
3. `<pm-exec> sass --no-source-map <stylesRoot>/main.scss <outDir>/.main.verify.css` when a Sass tree exists; then delete the throwaway file.
4. `lint:styles` and the formatter check.

If newly created project files fail, correct them. If pre-existing files fail, report without editing them.

**Done when**: the engine audit/build passes, Sass (when present) compiles, and lint/format results are stated as a pass/fail list.

## 5. Report and hand off

- State installed / kept / created / skipped with reasons.
- Give the import order relative to the actual application entry: `build/tokens.css` (consolidated themes) then `<stylesRoot>/main.scss`. Do not import per-theme `tokens.*.css` files; their `:root` blocks bypass theme selection. Dark mode uses `document.documentElement.dataset.theme = 'dark'`.
- Record the setup in the hub: fill the `Application target` section of `.kami-design/workspace.md` with `Status: configured`, `Authored token root`, `Token engine`, `Build command`, `Derived outputs`, `Styles root` (the path and its architecture, or `none`) and `Bootstrap recipe (optional)`. Paths are relative to the index. This section is the durable handoff record that `kami-design-tokens` reads, so write only values this run verified.
- Render a **Handoff context** block that repeats those recorded values and adds what the index does not hold: scaffolded themes and starter/bridge status. Note that seed values are placeholders for `kami-design-tokens`.
- Recommend, without running git: commit `.kami-design/tools/token-engine/` and the authored tokens; git-ignore the derived-output directory and `.token-engine-audit.json`.
- Suggest `chore(styles): set up token and engine prerequisites`.
- Hand off to `kami-design-tokens` for brand work, pointing it at the recorded `Application target`.

**Done when**: the `Application target` section is recorded, and the report and Handoff context are rendered.

## Rules

- No installation, seeding or script replacement before the human confirms the plan. "Just do it" turns later checkpoints into stated defaults; the Gate still pauses.
- Never install Style Dictionary, Terrazzo or any second token compiler, and never leave two production writers.
- Never replace an existing token tree, and never regenerate authored tokens.
- The engine copy under `.kami-design/tools/token-engine/` holds runtime resources, not a second editable token tree.
- Copy the Sass starter only into an absent or empty styles root; a nonempty directory is a conflict to report without merging or overwriting.
- Never overwrite a project README or other existing document.
- No git operations.

## Checklist before yielding

- [ ] `.kami-design/tools/token-engine/` contains the engine, token templates, visualizer, diagnostic-report and shared Kami presentation templates, and assets.
- [ ] `tokens:build` runs the project-local engine.
- [ ] Existing token trees, unrelated configuration and custom Sass variables were preserved.
- [ ] The engine audit/build passed and Sass compiled when applicable.
- [ ] The hub's `Application target` records the token root, engine path, build command, derived outputs and styles root, and the Handoff context repeats them.
