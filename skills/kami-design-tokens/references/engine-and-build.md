# Token Engine & Compilation Reference

Read when running the engine: auditing, building, proposing with its helpers, or bootstrapping a fresh tree.

Operational guide for the bundled `token-engine` CLI: auditing authored token JSON, compiling derived outputs, and proving the result.

---

## Contents

- 1. Execution lane
- 2. Authored tokens are the authority
- 3. Invoking sync
- 4. Derived outputs and ownership
- 5. Audit stamp and theme coverage
- 6. Tier invariants
- 7. Recipes
- 8. Subcommand reference
- 9. UI library profiles

## 1. Execution lane

Use the project-local engine when the project has one and it is current. Check it first with the installed skill's engine; the check is read-only:

```bash
node <skill-root>/scripts/token-engine.mjs install --root . --check
```

`current` means use it. `outdated` or `unstamped` means stop and ask the human to run `kami-design-token-setup`, which upgrades it behind its plan gate. `newer` means the installed skills are older than the project's engine: use the project engine and say so. `--upgrade` and `--version` exist, but this skill never upgrades an engine.

```bash
node .kami-design/tools/token-engine/scripts/token-engine.mjs --help
```

Otherwise use the installed skill's engine at `<skill-root>/scripts/token-engine.mjs`. `npx token-engine` is never used: this repository is unpublished and the CLI ships inside the skill.

Verify the engine file exists before running commands. If it is missing, report incomplete installation and route prerequisite setup to the human-invoked `kami-design-token-setup` skill.

---

## 2. Authored tokens are the authority

`tokens/` (or the project's recorded token root) is the only token source of truth: `primitive/`, `semantic/`, `component/` plus sparse `themes/<name>/` overlays.

- Edit token JSON directly, after the human reviews the proposal.
- `tokens.config.json` is optional: an explicit bootstrap proposal, or explicitly supplied audit floors/guide prose. It never overrides authored values.
- `sync` audits and compiles the existing tree. It never extracts, generates or rewrites token sources.
- `--force` applies to derived outputs only.
- A generation receipt or recipe that differs from the tokens is informational (“authored edits since bootstrap”), not a reason to regenerate.

Theme overlays override by token path over the shared baseline; matching category filenames are for navigation. A theme directory contains only changed aliases.

---

## 3. Invoking sync

```bash
node <skill-root>/scripts/token-engine.mjs sync --tokens tokens --out build --theme all --force
```

- `--theme all` audits and compiles every discovered appearance; a single name restricts both.
- `--force` overwrites derived outputs. It never regenerates tokens.
- `--spec <file>` supplies audit floors and guide prose only.
- `--dry-run` performs the audit and build planning without writing a stamp, outputs or manifests.

`sync` is the ordinary path. Use the narrower subcommands when only one stage is needed.

---

## 4. Derived outputs and ownership

The engine is the production compiler:

| Artifact | Content |
| --- | --- |
| `tokens.css` | CSS custom properties for every theme, with scoped overrides |
| `tokens.scss` | Sass variables: semantic/component/layout forward `var(--…)`; primitive spacing/type/radius keep authored units |
| `theme.css` | Tailwind v4 `@theme` block |
| `tokens.js`, `tokens.d.ts` | Typed token exports and theme dictionaries |
| `components.md`, `DESIGN.md` | Derived component tables and design contract |
| `visualizer.html` | Optional interactive inspection surface |

Consumers import the consolidated `tokens.css` once. Do not also import `tokens.<theme>.css`: those are per-theme `:root` dumps that bypass scoped selection.

For Sass 7-1, the project's `abstracts/_variables.scss` forwards the generated `tokens.scss` through a relative path; keep custom authored variables beside it.

---

## 5. Audit stamp and theme coverage

- `audit` (and `sync`) evaluates the 42 canonical contrast pairs per theme plus tier/alias integrity.
- A pass writes `.token-engine-audit.json` with the tree hash **and the audited theme names**.
- `build` requires a fresh stamp for the themes it emits: the selected theme, every discovered theme for `all`, or light+dark for paired UI profiles. A light-only audit cannot authorize an unaudited dark build.
- `audit --dry-run` computes the same results without creating or removing a stamp.

---

## 6. Tier invariants

- Primitive tokens hold raw values only (no aliases, including inside composites).
- Semantic tokens alias primitive tokens.
- Component tokens alias semantic tokens.
- Themes override existing token paths only; unknown paths, tier changes and type changes are rejected at load.

The engine reports violations with the token path; fix the source rather than suppressing the check.

---

## 7. Recipes

### Read-only review

```bash
node <skill-root>/scripts/token-engine.mjs route --root . --tokens tokens --build build --spec tokens.config.json --json
node <skill-root>/scripts/token-engine.mjs diagnose --root . --tokens tokens --build build --spec tokens.config.json
node <skill-root>/scripts/token-engine.mjs audit --tokens tokens --theme all --dry-run
```

None of these mutate the project. Replace the three paths with the project's recorded token root, output folder and recipe; `route` and `diagnose` otherwise look only at `tokens/`, `build/` and `tokens.config.json` under the root. Present evidence, then wait for the human.

### Proposal math (no writes)

Import pure helpers from the engine's ESM entry; no CLI side effects run on import:

```js
const { parseToOklch, buildRamp, checkContrast } =
  await import('./.kami-design/tools/token-engine/scripts/token-engine.mjs');
```

`parseToOklch`, `dtcgToOklch`, `oklchToHex`, `dtcgColorValue`, `buildRamp`, `checkContrast`, `typographyScale`, `pairedLineHeights`, `spacingScale`, `radiusScale`, `buildHarmony` and `nearestColorName` are exported. Use them to calculate a proposal; do not hand-compute OKLCH or contrast.

### Explicit bootstrap (create route)

Only for a project with no usable authored tree. Start the proposal from `assets/tokens.config.example.json` beside the engine (fields in [token-system.md](token-system.md)) and validate it with `generate --dry-run`. Prepare the proposal and its resolved empty destination, show both, and wait for the human's review.

```bash
node <engine> generate --spec <proposal>.json --out /tmp/token-proposal
```

Generation writes a fresh tree and refuses a non-empty destination. Keep the proposal in OS temp unless the reviewed scope explicitly names a project path. After approval, generate once into the reviewed empty token destination; generation is not a live authority. Then audit and build the resulting tree. Never run a baseline audit before the tree exists, reuse `generate` over an occupied tree, or invoke the hand-invoked setup skill on the human's behalf.

### Audit failure remediation

Keep approved fixes in the authored semantic baseline or the selected theme overlay. Do not regenerate to apply a remedy.

### Integration (when requested)

Migrate foreground literals in the requested scope to semantic tokens, report residual literals with reasons, run `tokens:build`, then verify the application uses the consolidated stylesheet.

### Figma

For interchange limits and conversion expectations, read [figma-interoperability.md](figma-interoperability.md). Do not treat it as a synchronization guarantee.

---

## 8. Subcommand reference

| Subcommand | Purpose | Key flags | Exit codes |
| :-- | :-- | :-- | :-- |
| `sync` | Audit the authored tree, then compile it | `--root`, `--spec`, `--tokens`, `--out`, `--theme <name\|all>`, `--selector`, `--package`, `--baseline`, `--force`, `--dry-run`, `--allow-unaudited`, `--json`, `--quiet` | 0 ok, 2 usage, 3 refusal, 4 audit, 5 validation |
| `init` | Detect context and bootstrap a proposal spec | `--spec`, `--root`, `--force`, `--dry-run`, `--json` | 0, 2, 5 |
| `audit` | Contrast + tier gate over the authored tree | `--tokens`, `--theme <name\|all>`, `--min-ratio`, `--min-apca`, `--spec`, `--baseline`, `--dry-run`, `--json` | 0 pass, 2 usage, 4 fail |
| `build` | Compile composed tokens to CSS/SCSS/Tailwind/TS/docs | `--tokens`, `--out`, `--theme`, `--selector`, `--format`, `--package`, `--prefix`, `--spec`, `--profile`, `--visualizer`, `--allow-unaudited`, `--force`, `--dry-run` | 0, 2, 3, 5 |
| `generate` | Write one fresh bootstrap/proposal tree | `--spec`, `--out`, `--dry-run` | 0, 2, 3, 5 |
| `extract` | Mine candidate colors/typography into a proposal spec | `--root`, `--url`, `--html`, `--out`, `--audit-baseline`, `--out-baseline`, `--force`, `--dry-run` | 0, 2, 3 |
| `route` | Read-only state inspection and next-action recommendation | `--root`, `--spec`, `--tokens`, `--build`, `--json` | 0, 2 |
| `diagnose` | Read-only health report; `--report` also writes the HTML review | `--root`, `--spec`, `--tokens`, `--build`, `--report`, `--force` | 0, 2, 3 |
| `scaffold` | Companion formatter, linter and transformer configs from the packaged templates (used by setup) | `--root`, `--formatter`, `--linter`, `--css`, `--transformer`, `--styles-root`, `--out`, `--force`, `--dry-run`, `--json` | 0, 2, 3 |
| `install` | Install or upgrade the project-local engine; `--check` reports its state read-only | `--root`, `--check`, `--upgrade`, `--dry-run`, `--json` | 0, 1, 2, 3 |
| `figma` | Lossy import/export of Figma Variables JSON | `--to-figma`, `--from-figma`, `--out`, `--force` | 0, 2, 3, 5 |

Flags are parsed strictly: an unknown, repeated, or valueless flag exits 2, and `--flag value` and `--flag=value` are equivalent.

---

## 9. UI library profiles

`build --profile <id>` maps semantic roles to a library's documented names: `shadcn`, `bootstrap`, `primevue`, `antd`, `mui`, `chakra`, `radix`, `fluent`. The token tree never adopts library naming; new libraries enter only by request.
