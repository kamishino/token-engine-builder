---
name: kami-design-token-setup
description: "Set up a project's token/CSS prerequisites: formatter, Stylelint, Style Dictionary, Sass 7-1 + BEM, and 3-tier token seeds. Hand-invoked only; run before kami-design-tokens."
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
disable-model-invocation: true
---

# Kami Design Token Setup

Prepare a frontend project with self-sufficient token and CSS prerequisites so `tokens:build` passes out-of-the-box, establishing the token foundation that `kami-design-tokens` then authors brand decisions on.

Project workspace: read `.kami-design/workspace.md` when it exists. It names the canonical plan, experiment records and the project's native application paths. The shared index and handoff shapes ship as build-generated resources under `templates/design-workspace/`; read them when creating or continuing a handoff, and treat the published copies as distribution rather than separately editable protocol.

## Architecture: Seams and Decoupling

Treat the prerequisite foundation as a zero-decision, not zero-visibility mechanical substrate:

- **Interface & Implementation**: The `tokens:build` and `lint:styles` scripts, entry outputs (`build/tokens.css`, `build/tokens.dark.css`, `<stylesRoot>/main.scss`), pinned devDependencies, and Sass 7-1 module architecture (`@use`).
- **Seam**: This skill authors no brand decisions; it scaffolds the canonical default 3-tier token system, and `kami-design-tokens` rebrands its values from `tokens.config.json`.
- **Locality & Leverage**: Centralize token compilation inside the target project, making it self-contained without external toolchain assumptions.
- **Human presence**: The human is a present participant, never a per-action approver. **Checkpoint** — at a named seam, show evidence or an artifact, state your recommendation and reason, invite a reaction, and pause where the step says so. **Gate** — hard pause; proceeding without the human is unsafe. **Narration** — during deterministic stretches, state findings and results in one batched update per step; never seek confirmation for individual commands or file writes. Never ask the human for a fact you can read; always show the human a judgment you inferred from facts. An instruction to proceed autonomously ("just do it", "don't ask") is an **autonomous opt-out**: state it once, checkpoints become narrated stated-defaults, Gates still pause. A session that cannot receive replies counts as autonomous opt-out; list skipped checkpoints at yield. This skill's single Gate is the Step 2 plan confirmation; every other presence element is Narration or a conditional prompt marked in its step.

Consult sibling references on demand:

- [`references/detection-and-defaults.md`](references/detection-and-defaults.md): Triage detection matrix, installed evidence signatures, and pinned default packages.
- [`references/sass-7-1-bem.md`](references/sass-7-1-bem.md): Sass 7-1 folder roles, modern `@use` composition rules, and BEM selector conventions.
- [`references/fowler-tier-mapping.md`](references/fowler-tier-mapping.md): Mapping Martin Fowler's Option/Decision/Component model to repository DTCG canon.
- [`references/fork-biome.md`](references/fork-biome.md): Instructions and config delta when substituting Biome for Prettier.
- [`references/fork-terrazzo.md`](references/fork-terrazzo.md): Instructions and config delta when substituting Terrazzo for Style Dictionary v5.
- [`references/fork-css-transformers.md`](references/fork-css-transformers.md): Setup recipes for optional Lightning CSS or PostCSS integration.
- [`references/fork-css-architectures.md`](references/fork-css-architectures.md): Scaffolding instructions for ITCSS, Utility-First (Tailwind v4), or SMACSS.

---

## Process

### 1. Detection Triage

Inspect the project root (`process.cwd()`) before proposing changes:

- **Narration**: state in one line what will be inspected (project root, toolchain slots per [`references/detection-and-defaults.md`](references/detection-and-defaults.md) §1) before inspecting.
- Verify `package.json` exists. If missing, stop and tell the user: "No package.json found — initialize the project first (e.g. `npm init` or your framework's create command), then re-invoke kami-design-token-setup."
- Detect the package manager and audit every toolchain slot per [`references/detection-and-defaults.md`](references/detection-and-defaults.md) (§1 slot matrix, §2 lockfile precedence). If `.pnp.cjs` exists, stop and report Yarn PnP as unsupported. State the recovery in the same message: switch the project to a node-modules linker and re-invoke.
- Check for workspace root definitions (`workspaces` in `package.json`, `pnpm-workspace.yaml`, `lerna.json`, `nx.json`, `turbo.json`) to select workspace install flags.
- Record `node --version` and include it in the step-2 plan.
- Inspect working tree status with `git status --porcelain` if git is initialized; record uncommitted file presence for the confirmation note.
- **Done when**: Every toolchain slot is classified present or missing with exact evidence paths identified, ready to state per-slot in the Step 2 plan.

### 2. Consolidated Plan + Confirmation

Present ONE consolidated execution plan and await user confirmation — this is the skill's single **Gate (plan confirmation)**: dependency installs never proceed without it, including under autonomous opt-out:

- Present each toolchain slot as one formatted line — `slot — keep|default (evidence path, or "missing") — switch: `keyword`` — plus, for fork slots, a one-line trade-off using these disclosures:
  - `biome`: "single fast Rust binary replaces Prettier; format scripts move to Biome" ([`references/fork-biome.md`](references/fork-biome.md))
  - `terrazzo`: "DTCG-native compiler, but diverges from the Style Dictionary pipeline — `kami-design-tokens` then treats engine output, not `tokens:build`, as compiler of record" ([`references/fork-terrazzo.md`](references/fork-terrazzo.md))
  - `lightning`: "Rust-speed transforms; requires the one permitted framework-config edit (Vite `css.transformer`)" ([`references/fork-css-transformers.md`](references/fork-css-transformers.md))
  - `postcss`: "plugin ecosystem (autoprefixer etc.); extra config to maintain" ([`references/fork-css-transformers.md`](references/fork-css-transformers.md))
  - `itcss`: "native CSS `@layer`, zero Sass dependency; components consume CSS variables directly" ([`references/fork-css-architectures.md`](references/fork-css-architectures.md))
  - `tailwind`: "utility-first single `main.css` via `@theme`; no Sass 7-1/BEM tree" ([`references/fork-css-architectures.md`](references/fork-css-architectures.md))
  - `smacss`: "five-category folders (base/layout/modules/states/theme) instead of 7-1" ([`references/fork-css-architectures.md`](references/fork-css-architectures.md)) Defaults remain: Formatter: Prettier + Stylelint (reply `biome` to switch), Token Compiler: Style Dictionary (reply `terrazzo`), CSS Transformer: none (reply `lightning` or `postcss`), CSS Architecture: Sass 7-1 + BEM (reply `itcss`, `tailwind`, or `smacss`).
- Surface the heuristic decisions as correctable plan lines, each with its evidence and "reply to override": package manager (lockfile found), workspace install target/flag, styles root (resolution rule that fired). A different styles-root path in the confirmation reply replaces `__STYLES_ROOT__` everywhere in Steps 4–5.
- List exact packages to install with pinned majors (`style-dictionary@^5`, `prettier@^3`, `stylelint@^17`, `sass@^1`, `stylelint-config-standard-scss@^17`, `postcss-scss@^4`).
- List every file to be created or modified (including `package.json` scripts and the git-dirtiness note from step 1 when the tree is dirty).
- Explicitly declare safety rules: existing configuration files are never overwritten; no git operations (commit, stage, stash) are performed.
- If existing rival tools are detected (e.g. both Prettier and Biome configs), preserve both, defer to the tool referenced in existing npm scripts, and prompt only if unreferenced.
- **Done when**: User responds with confirmation; any overrides in the reply (slot keywords, styles root) are incorporated and restated in one line before Step 3.

### 3. Install Dependencies

Execute package installation using the detected package manager:

- State the exact install command (package manager, workspace flag, package list) before running it.
- Run the detected package manager's install command from [`references/detection-and-defaults.md`](references/detection-and-defaults.md) §2 (workspace flag when step 1 found a workspace root) — one invocation covering all confirmed packages.
- On installation failure, halt immediately: display the command output verbatim, do not modify files, and do not retry with `--force` or `--legacy-peer-deps`. Offer exactly two continuations and stop: fix the cause and re-invoke, or revise the plan (switch/drop a slot). Never retry on your own.
- **Done when**: All confirmed packages appear in `package.json` `devDependencies` and the lockfile is updated.

### 4. Write Configs & Scripts

Scaffold missing tooling configurations and wire npm scripts:

- Copy config templates from `templates/configs/` relative to the skill directory, replacing `__STYLES_ROOT__` with the resolved styles directory (styles root resolved per [`references/detection-and-defaults.md`](references/detection-and-defaults.md) §3):
  - `.prettierrc.json` (if missing) and append missing entries to `.prettierignore` (`build/`, `__STYLES_ROOT__/abstracts/_variables.scss`).
  - `stylelint.config.mjs` (if missing).
  - `sd.config.mjs` (if missing). If dark semantic tokens exist or seeds are being scaffolded, also write `sd.dark.config.mjs`. If an existing Style Dictionary config is detected under another name, preserve it and target it in the build script without writing templates.
- Add missing scripts to `package.json` without overwriting existing entries:
  - `"tokens:build"`: `"style-dictionary build --config sd.config.mjs && style-dictionary build --config sd.dark.config.mjs"` (omit the dark command when dark tokens are absent).
  - `"lint:styles"`: `"stylelint \"__STYLES_ROOT__/**/*.scss\""`
  - `"format"`: `"prettier --write ."`
  - `"format:check"`: `"prettier --check ."`
- Forks confirmed in step 2 replace the payloads and scripts above per their reference, loaded now: Biome → [`references/fork-biome.md`](references/fork-biome.md); Terrazzo → [`references/fork-terrazzo.md`](references/fork-terrazzo.md) (no `sd.config` templates); transformer → [`references/fork-css-transformers.md`](references/fork-css-transformers.md); ITCSS/Tailwind/SMACSS → [`references/fork-css-architectures.md`](references/fork-css-architectures.md) (CSS stylelint config, CSS lint glob, `sd.config.mjs` without `scssAliases` where documented).
- **Narration**: state created-vs-kept configs and scripts in one line.
- **Done when**: All required configs exist on disk and `package.json` contains valid scripts.

### 5. Scaffold Tokens & Styles

Populate initial 3-tier token seeds and Sass 7-1 architecture:

- **Tokens**: If `tokens/` is absent or contains no `*.tokens.json` files, copy `templates/tokens/**` to `tokens/` (full canonical defaults: primitive ramps incl. feedback, semantic `light`/`dark`/`high-contrast`, 9 component files). If tokens already exist, leave them untouched.
- **Sass 7-1**: Scaffold `<stylesRoot>/` directories (`abstracts/`, `base/`, `components/`, `layout/`, `pages/`, `themes/`, `vendors/`). Each folder receives an `_index.scss`. Seed partials: `base/_reset.scss`, `base/_typography.scss`, `components/_button.scss`, `abstracts/_mixins.scss`, and the root entry `<stylesRoot>/main.scss`. For ITCSS, Tailwind, or SMACSS, scaffold the folder/entry structure from [`references/fork-css-architectures.md`](references/fork-css-architectures.md) instead of `templates/styles/`.
- Copy `templates/target-README.md` to `<stylesRoot>/README.md` if missing.
- **Narration**: state which token/styles trees were seeded and which pre-existing trees were left untouched.
- **Done when**: Token and stylesheet directories contain the complete structure without overwriting pre-existing user files.

### 6. Build and Verify

Execute verification pipeline using the detected package manager (`<pm> run <script>`):

1. **Token Compilation**: Run `tokens:build`. Verify exit 0 and check generated artifacts: `build/tokens.css`, `build/tokens.dark.css` (if dark semantic tokens present), and `<stylesRoot>/abstracts/_variables.scss`.
2. **Style Linting**: Run `lint:styles`. Verify exit 0 and absence of stylelint errors.
3. **Sass Compilation**: Run `<pm-exec> sass --no-source-map <stylesRoot>/main.scss build/.main.verify.css`. Verify exit 0, then delete `build/.main.verify.css`.
4. **Formatting Check**: `<pm-exec> prettier --check` (or `biome check` on the Biome fork) against created files. Verify all created files comply.
5. **Tier Invariant Audit**: grep `tokens/semantic/` and `tokens/component/` for `oklch\(|#[0-9a-fA-F]{3,8}|[0-9](px|rem)` outside `"{…}"` alias strings — expect zero hits.

- If verification fails on newly created files, correct them. If pre-existing files fail, report findings without modifying them.
- **Narration**: state checks 1–5 as a pass/fail list even when all pass.
- **Done when**: Checks 1–5 execute and pass with zero errors, or the failure is reported with output.

### 7. Report & Handoff

Present summary of completed setup:

- List installed / kept / created / skipped with reasons.
- Give the entry imports as root-relative paths in order — `build/tokens.css`, `build/tokens.dark.css`, `<stylesRoot>/main.scss` — plus one worked example computed from the detected entry file's location (entry at `src/main.*` with styles root `src/styles`: `import '../build/tokens.css'; import '../build/tokens.dark.css'; import './styles/main.scss';`). Compute every specifier relative to the actual entry file; create the entry files only, never edit framework entry files.
- Document dark mode activation via `document.documentElement.dataset.theme = 'dark'`.
- Render a **Handoff context** block the user can quote when invoking `/kami-design-tokens`, with exactly: compiler of record (`tokens:build`, or the confirmed fork and its consequence from Step 2), styles root, entry import example (from the bullet above), themes scaffolded, and the note that seed values are placeholders `kami-design-tokens` replaces from `tokens.config.json` via `sync --force`.
- Suggest the conventional commit message: `chore(styles): set up token and Sass prerequisites`.
- Hand off to `kami-design-tokens`: prompt the user to invoke `/kami-design-tokens` to customize the palette, contrast ramps, and component tokens. Record the same Handoff context in `.kami-design/workspace.md` when the project uses the shared design workspace, and use the packaged `templates/design-workspace/handoff.md` shape so a later session can resume without this transcript.
- If another skill needs prerequisites that are missing, it tells the human to invoke this skill; never treat this hand-invoked setup as automatically callable.
- **Done when**: Final report is rendered with exact import paths and handoff guidance, the **Handoff context** block is rendered, and no git mutations were executed.

---

## Pre-Yield Checklist

Verify these observable states before completing work:

- [ ] Required devDependencies are installed in `package.json` with pinned major ranges.
- [ ] No pre-existing user configuration files were overwritten.
- [ ] `tokens:build` compiles `build/tokens.css` (+ `build/tokens.dark.css` when dark tokens exist) and generates `<stylesRoot>/abstracts/_variables.scss`.
- [ ] `lint:styles` runs cleanly against the stylesheet tree.
- [ ] Sass compiles `<stylesRoot>/main.scss` cleanly without errors or deprecated syntax.
- [ ] Format check on created files passes.
- [ ] Tier grep returns zero hits outside primitive ramps.
- [ ] No framework application source code was edited (sole exception: Vite `css.transformer` when the Lightning fork was confirmed).
- [ ] Zero git mutations (commit, stage, stash) were executed by the agent.
- [ ] Step 2 plan showed per-slot evidence, fork trade-offs, and correctable heuristic lines (package manager, styles root); **Handoff context** rendered at Step 7.
