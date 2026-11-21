---
name: kami-design-token-setup
description: 'Set up missing project-local token/CSS prerequisites: the bundled token engine, token seeds, formatter, Stylelint and optional Sass/Tailwind structure. Hand-invoked only; existing working prerequisites do not require setup.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
disable-model-invocation: true
---

# Kami Design Token Setup

Prepare a project so it can audit and compile authored token JSON with one project-local engine, and so `kami-design-tokens` can take over brand work without installing a second compiler.

**Before running a command:** state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

Project workspace: resolve the consumer hub and reuse its owned artifacts through the Workspace first procedure below.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, or writes. Resolve the consumer project, hub, and owned artifacts first and reuse them; create missing workspace state only when the task authorizes writing. The human-invoked install gate still precedes all setup operations.

## Architecture: Seams and Decoupling

- **Interface**: `tokens:build`, `lint:styles` and formatter scripts; derived outputs under the project's build directory; authored token JSON under the project's token root.
- **Implementation**: a versioned copy of the bundled engine at `.kami-design/tools/token-engine/` (`scripts/token-engine.mjs`, `templates/tokens/`, `templates/visualizer/`, `templates/diagnostic-report/`, `templates/kami-ui/`, `assets/`), plus formatter/linter configuration. These are runtime resources, not a second editable token tree.
- **Seam**: authored token JSON is the only token authority; the engine audits and compiles it. `tokens.config.json` is an optional bootstrap proposal, never a live override.
- **Locality & Leverage**: one engine owns audit and compilation, so a clean checkout builds with Node alone.
- **Human presence**: **Gate (plan confirmation)** — no installation, seeding or script replacement before the human confirms. **Checkpoint** — after verification, show the imports and handoff. **Autonomous opt-out** — "just do it" turns checkpoints into stated defaults; the Gate still pauses.

Consult sibling references only when the task reaches them:

- [`references/detection-and-defaults.md`](references/detection-and-defaults.md): slot detection matrix, package manager precedence, styles-root resolution.
- [`references/sass-7-1-bem.md`](references/sass-7-1-bem.md): 7-1 roles, `@use` composition, BEM conventions, and the opt-in empty-root starter/bridge procedure.
- [`references/fowler-tier-mapping.md`](references/fowler-tier-mapping.md): repository tier policy versus Fowler's Option/Decision/Component model.
- [`references/fork-biome.md`](references/fork-biome.md): formatter delta when Biome replaces Prettier.
- [`references/fork-css-transformers.md`](references/fork-css-transformers.md): optional Lightning CSS or PostCSS integration.
- [`references/fork-css-architectures.md`](references/fork-css-architectures.md): ITCSS, Tailwind v4 or SMACSS scaffolding.

---

## Process

### 1. Inspect

- Verify `package.json`; if missing, stop and ask the human to initialize the project.
- Detect the package manager and workspace root per [`references/detection-and-defaults.md`](references/detection-and-defaults.md) §2. Yarn PnP (`.pnp.cjs`) is unsupported: stop with that recovery.
- Classify these slots with the evidence found:
  - formatter (Prettier or Biome),
  - style linter (Stylelint or none),
  - CSS architecture (Sass 7-1 or a requested alternative),
  - CSS transformer (none by default),
  - token root and derived-output directory,
  - any existing token compiler/build script.
- Treat Sass as existing only with `.scss` or `sass` evidence. A new Sass 7-1 starter is an explicit architecture choice; an empty styles root is not implicit permission to select it.
- If a compiler already owns production tokens, record its script, config, output paths and custom transforms. Do not read its results as the new authority yet.
- **Done when**: every slot is classified with an exact evidence path, and the token root, output directory and existing compiler (if any) are named.

### 2. Confirm the plan

Present one consolidated plan and wait for the human — this is the Gate:

- The engine copy destination `.kami-design/tools/token-engine/` and every source/destination pair, including the visualizer, diagnostic-report and shared Kami presentation templates the copied engine loads.
- Whether token seeds will be created: only when no authored token tree exists.
- The exact `tokens:build` script, preserving existing native token/output paths when they already exist.
- Whether `_variables.scss` gets a relative `@forward` (Sass tree) or no bridge (CSS/Tailwind).
- Whether the opt-in Sass 7-1 starter will be applied: the resolved styles root, its absent/empty status, every source/destination pair, the reset/body/button content it emits, and the generated tokens bridge. Starter approval is separate from token-seed approval. Plain CSS/Tailwind and nonempty styles roots skip starter copying.
- Packages to install: formatter/linter/CSS architecture only. Do not install Style Dictionary, Terrazzo or any second token compiler.
- Files created or modified, and a statement that existing unrelated configuration is preserved. No git operations.
- The hub index `.kami-design/workspace.md`: created from the packaged `templates/design-workspace/workspace.md` when absent, and its `Application target` section updated with the verified paths and build command.
- For projects with an existing compiler: the proposed cutover, the obsolete files it would retire, and any custom transform that has no engine equivalent.
- Present available non-compiler alternatives only when requested or when detected evidence makes one relevant; do not turn setup into a tool menu.

**Done when**: the human confirms or corrects the plan, and every override is restated in one line before Step 3.

### 3. Install and wire

- Copy `<skill-root>/scripts/token-engine.mjs`, `<skill-root>/templates/tokens/`, `<skill-root>/templates/visualizer/`, `<skill-root>/templates/diagnostic-report/`, `<skill-root>/templates/kami-ui/` and `<skill-root>/assets/` into `.kami-design/tools/token-engine/`. Create missing resources; reuse identical ones; if a different tool tree already exists there, stop and ask for a reviewed replacement instead of overwriting it. Never copy the illustrative `target-README.md` into the consumer project.
- If no authored token tree exists, copy the engine's token templates to the token root. Never replace an existing token tree.
- Set `tokens:build` to `node .kami-design/tools/token-engine/scripts/token-engine.mjs sync --root . --tokens <tokenRoot> --out <outDir> --theme all --force`. The force refreshes derived outputs only; token sources are never regenerated.
- For an explicitly approved new Sass 7-1 starter, follow the starter procedure in [`references/sass-7-1-bem.md`](references/sass-7-1-bem.md) §1.1. Copy only into an absent/empty styles root; a nonempty directory is a conflict to report without merging or overwriting.
- For any Sass 7-1 tree, ensure `<stylesRoot>/abstracts/_variables.scss` forwards `<outDir>/tokens.scss` through a computed relative path, and keep `_index.scss` forwarding it. Preserve custom authored variables and existing module contents.
- Write the confirmed formatter/linter configs only when missing, following the selected reference for forks.
- For an existing compiler, replace production ownership with the engine command and retire only the files identified in Step 2. If a required custom transform has no equivalent, stop that cutover and report the missing mapping.
- **Done when**: the engine resources, token inputs and scripts exist, and no pre-existing unrelated file was overwritten.

### 4. Verify

Run from the project root with the detected package manager:

1. `node .kami-design/tools/token-engine/scripts/token-engine.mjs audit --tokens <tokenRoot> --theme all --dry-run` — read-only validation, no stamp.
2. `npm run tokens:build` — audit + compile; confirm the derived CSS, JS/types, docs and `tokens.scss`.
3. `<pm-exec> sass --no-source-map <stylesRoot>/main.scss <outDir>/.main.verify.css` when a Sass tree exists; then delete the throwaway file.
4. `lint:styles` and the formatter check.

If newly created project files fail, correct them. If pre-existing files fail, report without editing them.

**Done when**: the engine audit/build passes, Sass (when present) compiles, and lint/format results are stated as a pass/fail list.

### 5. Report and hand off

- State installed / kept / created / skipped with reasons.
- Give the import order relative to the actual application entry: `build/tokens.css` (consolidated themes) then `<stylesRoot>/main.scss`. Do not import per-theme `tokens.*.css` files; their `:root` blocks bypass theme selection.
- Dark mode uses `document.documentElement.dataset.theme = 'dark'`.
- Record the setup in the hub: fill the `Application target` section of `.kami-design/workspace.md` with `Status: configured`, `Authored token root`, `Token engine`, `Build command`, `Derived outputs`, `Styles root` (the path and its architecture, or `none`) and `Bootstrap recipe (optional)`. Paths are relative to the index. This section is the durable handoff record that `kami-design-tokens` reads, so write only values this run verified.
- Render a **Handoff context** block that repeats those recorded values and adds what the index does not hold: scaffolded themes and starter/bridge status. Note that seed values are placeholders for `kami-design-tokens`.
- `templates/target-README.md` is an illustrative reference with default paths, not a consumer file to copy. Do not overwrite project README or other existing documents during automatic setup.
- Suggest `chore(styles): set up token and engine prerequisites`.
- Hand off to `kami-design-tokens` for brand work, pointing it at the recorded `Application target`.
- **Done when**: the `Application target` section is recorded, the report and Handoff context are rendered, and no git mutation was performed.

---

## Pre-Yield Checklist

- [ ] `.kami-design/tools/token-engine/` contains the engine, token templates, visualizer, diagnostic-report and shared Kami presentation templates, and assets.
- [ ] `tokens:build` runs the project-local engine and never regenerates authored tokens.
- [ ] No second production compiler is installed or left as a writer.
- [ ] Existing token trees, unrelated configuration and custom Sass variables were preserved.
- [ ] The engine audit/build passed and Sass compiled when applicable.
- [ ] The hub's `Application target` records the token root, engine path, build command, derived outputs and styles root, and the Handoff context repeats them.
