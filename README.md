# token-engine-builder

![check](https://github.com/kamishino/token-engine-builder/actions/workflows/check.yml/badge.svg) ![release](https://img.shields.io/github/v/release/kamishino/token-engine-builder) ![license](https://img.shields.io/github/license/kamishino/token-engine-builder)

**Kami Design** builds and packages five self-contained AI agent skills plus a unified CLI for 3-tier W3C DTCG design tokens. The flagship cognitive skill `kami-design-tokens` guides autonomous agents through context detection, design/audit decisions, and application integration, while `token-engine` executes the deterministic math, contrast gates, and multi-theme compilation.

## Skills

| Skill                                                                  | Type                 | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [kami-design-tokens](src/skills/kami-design-tokens/SKILL.md)           | **Flagship Skill**   | Cognitive design token architecture: discovery, OKLCH scales, dual-gate audit, and framework integration                                                                                                                                                                                                                                                                                                                                                     |
| [kami-design-token-setup](src/skills/kami-design-token-setup/SKILL.md) | Setup Skill          | Hand-invoked step 0: inspects a project, then installs or reuses a project-local token engine, formatter, Stylelint, optional Sass 7-1 + BEM scaffolding and 3-tier token seeds when needed                                                                                                                                                                                                                                                                  |
| [kami-design-prototype](src/skills/kami-design-prototype/SKILL.md)     | Consumer Skill       | Model-invoked sandbox skill with a bundled `workbench.mjs` CLI: `scaffold` creates a foundation workspace (`src/` authoring inputs → `public/` served output), then the agent authors typed, co-located components under `src/project/`. `serve` runs the local workbench or Preview-only origin and `export` writes an uploadable static client. Prebuilt pages are install-free; rebuilding edited sources needs an existing Vite 8 + TypeScript toolchain |
| [kami-design-site-plan](src/skills/kami-design-site-plan/SKILL.md)     | Planning Skill       | Model-invoked planning skill with a `sitemap-review.mjs` CLI: purpose and goals → sitemap → goal-backed required page types → user journeys and required states → a proposed then confirmed `.kami-design/site-plan.md` plus a tokenized review workspace whose typed block the workbench reads                                                                                                                                                              |
| [kami-design-guide](src/skills/kami-design-guide/SKILL.md)             | Guide (user-invoked) | Optional entry point that reads `.kami-design/workspace.md` and routes to the owning skill, or opens its read-only workspace explorer on request. Owns no plan, tokens or project state; never auto-invokes the hand-only setup skill                                                                                                                                                                                                                        |

For task-based guidance, prerequisites and expected artifacts, see the [Kami Design skill guides](docs/skills/README.md).

Invocation splits the set, independently of purpose: `kami-design-site-plan`, `kami-design-prototype` and `kami-design-tokens` are model-invoked; `kami-design-token-setup` and `kami-design-guide` are hand-invoked (`disable-model-invocation: true` and a matching `allow_implicit_invocation: false`). No skill may invoke a hand-only one on the human's behalf.

All deterministic pipeline operations (`sync`, `init`, `audit`, `build`, `extract`, `generate`, `scaffold`, `route`, `diagnose`, `figma`) are driven by the unified `token-engine` CLI bundled directly inside `kami-design-tokens` (`<skill-root>/scripts/token-engine.mjs`). Inside a checkout of this repo, `npx token-engine` resolves the repo-local `bin`; installed skills bundle the same CLI, and agents must invoke `<skill-root>/scripts/token-engine.mjs` — never `npx`.

## Where skills install

Agent tools read skills from different folders. Common locations (check your agent's docs):

- Claude Code: `~/.claude/skills` or `.claude/skills`
- omp / Skills Protocol: `~/.agents/skills` or `.agents/skills`
- OpenCode: `.opencode/skills` (also reads `.claude/skills` and `.agents/skills`)
- Codex, Gemini CLI, Cursor, and other tools: use the skills/plugin directory that tool installs into

`SKILL.md` uses `<skill-root>` for the folder containing that file and `<target-skill-root>` for a handoff target. The agent resolves them from its skill loader; a human replaces them with the install folder. The agent is instructed to state the resolved path before running and to stop if it cannot resolve it; a command containing literal `<...>` is a failure, not a shell redirect.

## Why this exists

Hand-authored design tokens drift: hex values leak into semantic layers, contrast goes unmeasured, and build configs depend on toolchain installs. This repo treats authored token JSON as the authority, offers an optional bootstrap recipe for a fresh proposal, applies deterministic math (ramps, modular type, 4px spacing), gates compiled output on measured WCAG 2.1 + APCA contrast, and ships portable skills with their dependencies inlined at build time.

`kami-design-prototype` owns a private design sandbox: canonical DTCG token sources compile (Style Dictionary) to scoped CSS and a single browser bundle, and the agent uses session-only trials (Apply/Reset) whose DTCG revision briefs are evidence, not adoption. Application tokens still adopt only through `kami-design-tokens`. See the skill's `references/build-and-tokens.md`.

Built with TypeScript, Vite (SSR/Node lib mode), `colorjs.io/fn` partial imports (only `sRGB` + `OKLCH` registered), and Style Dictionary v5 driven programmatically.

## Pipeline

The suite decouples cognitive agent reasoning from deterministic mathematics. Projects without an existing token/styling toolchain can run `kami-design-token-setup` as an optional step 0 to install and configure prerequisites:

```text
┌────────────────────────────────────────────────────────┐
│        FLAGSHIP SKILL: kami-design-tokens (Cognitive)       │
│  Context Discovery → Reviewed Palette → Framework Wire │
└──────────────────────────┬─────────────────────────────┘
                           │ runs 1 command
                           ▼
┌────────────────────────────────────────────────────────┐
│   TOKEN ENGINE: explicit bootstrap, then compile       │
│  generate (fresh tree) → audit gate → multi-theme build│
└──────────────────────────┬─────────────────────────────┘
                           │
       ┌───────────────────┼───────────────────┐
       ▼                   ▼                   ▼
tokens/ (authored DTCG) tokens.css         tokens.js + tokens.d.ts
(3-tier tree)           (:host / :root)    (typed ESM dictionary)
```

The legacy 7 micro-skills (`token-style`, `token-extract`, `token-math`, `token-audit`, `token-build`, `ask-kami`, `improve-design-system`) were retired in v2.0; their capabilities live in `token-engine` CLI subcommands and the current skills.

Website work runs structure-first, then style:

```text
┌────────────────────────────┐      ┌──────────────────────────────────┐
│ kami-design-site-plan           │      │ kami-design-prototype              │
│ purpose → sitemap →        │ ───▶ │ style trial → all required pages │
│ page types → journeys      │      │ → navigable overview prototype   │
└────────────────────────────┘      └──────────────────────────────────┘
        confirmed .kami-design/site-plan.md ─────────┘
```

A confirmed plan is the structural authority; visual style and application token adoption remain separate decisions. One project-local hub (`.kami-design/`) holds the plan, experiment records and handoffs, and links the application's native token/compiler paths. The shared index and handoff shapes are authored once in `src/shared/templates/design-workspace/` and packaged into each skill's `templates/design-workspace/`.

Authored token JSON is the authority: raw values in `primitive/`, semantic aliases to primitives, component aliases to semantic roles, and sparse appearance overlays in `themes/<name>/`. See `ARCHITECTURE.md` §3.

## Install the skills

[![skills.sh](https://skills.sh/b/kamishino/token-engine-builder)](https://skills.sh/kamishino/token-engine-builder)

Install directly to your coding agents across machines using the [`skills`](https://skills.sh) CLI (requires Node `>=22.12`):

```bash
# Interactive global install — prompts for skills and detects your agents (Claude Code, omp/.agents, Codex, OpenCode, and 75+ more):
npx skills add kamishino/token-engine-builder -g

# One-shot global install for a specific agent:
npx skills add kamishino/token-engine-builder --skill kami-design-tokens -g -a claude-code -y

# Project-scoped install (saved into ./.agents/skills or ./.claude/skills and committed with your repo):
npx skills add kamishino/token-engine-builder --skill '*' -a claude-code -y

# Update installed skills across projects or globally:
npx skills update

# Remove skills:
npx skills remove kamishino/token-engine-builder -g
```

> **Windows tip**: If symlink creation fails due to Windows Developer Mode permissions, re-run with `--copy` to install independent copies instead of symlinks.
>
> **Contributor warning**: If you work on this repo locally and use `npm run deploy` (which links `skills/` directly via junctions into `~/.agents/skills`), do not run `npx skills add -g` into the same directory to avoid overwriting live dev symlinks.

### Upgrading from the pre-Kami Design names

The installable skills were renamed as a set:

| Former name           | Current name              |
| --------------------- | ------------------------- |
| `design-guide`        | `kami-design-guide`       |
| `website-planning`    | `kami-design-site-plan`   |
| `prototype-workbench` | `kami-design-prototype`   |
| `design-tokens`       | `kami-design-tokens`      |
| `setup-pre-tokens`    | `kami-design-token-setup` |

`npx skills update` refreshes skills under their current names; it does not delete an old-name installation. Remove those explicitly (or reinstall into a clean skills directory). `npm run deploy` links `skills/` into place and prunes the links it owns, so a deploy replaces the renamed links; copied installs (for example `--copy` on Windows) must be removed and reinstalled by hand.

### Offline / manual install (release zips)

Download a per-skill zip (`token-engine-kami-design-tokens-v*.zip`, `token-engine-kami-design-token-setup-v*.zip`) or the full bundle (`token-engine-builder-v*.zip`) from the [latest release](https://github.com/kamishino/token-engine-builder/releases/latest), extract into your agent's skills directory (see [Where skills install](#where-skills-install)) — done. Requires Node `>=22.12`; no install step, dependencies are inlined in each bundle.

## Build from source

Requires Node `>=22.12` (see `package.json` `engines`). Install dependencies, then use the scripts declared in `package.json` (`check` for the full gate, `build` for packages, `deploy` to link built skills).

## Use

### 0. Project Prerequisites Setup (Optional)

For greenfield or brownfield projects lacking styling tooling or token compilation, invoke `kami-design-token-setup` to install pinned dependencies, configure Sass 7-1 + BEM, and scaffold 3-tier seed tokens:

```bash
/kami-design-token-setup
```

### 0b. Website Structure, Then Visual Prototype

For a whole website rather than one page, plan the structure first, then explore style against the confirmed plan:

```text
kami-design-site-plan   purpose, goals → sitemap → page types → journeys → .kami-design/site-plan.md
                        scaffold/build/serve/export a review workspace → immutable client snapshots
kami-design-prototype  representative style trial → all required pages → navigable overview
```

The workbench build reads the plan's typed block, so rebuild with its explicit path:

```bash
node <skill-root>/scripts/workbench.mjs build --root .kami-design/prototypes/<name> --site-plan .kami-design/site-plan.md
```

The planner justifies every required page from a goal or obligation and never treats a reference site's navigation as mandatory scope. The workbench records style decisions separately, so rejecting a candidate look leaves the confirmed structure intact.

### 1. Bootstrap a fresh tree, then build it

`generate` is the only step that writes token JSON, and only into a fresh destination. `sync` audits and compiles the authored tree without rewriting it. Installed skills use the bundled invocation (`<skill-root>/scripts/token-engine.mjs`) instead — see the canonical scoped recipe in `src/skills/kami-design-tokens/references/engine-and-build.md`:

```bash
# Propose a starting tree once; review it, then build all themes:
npx token-engine generate --spec tokens.config.json --out tokens
npx token-engine sync --tokens tokens --out build --theme all --force --selector ":host, :root"
```

Outputs produced:

- `tokens/`: 3-tier DTCG token JSON (`primitive/`, `semantic/`, `component/`, sparse `themes/<name>/`).
- `build/tokens.css`: CSS custom properties with automatic `@media (prefers-color-scheme: dark)` and `[data-theme="dark"]` switching.
- `build/tokens.js` & `build/tokens.d.ts`: Strongly typed ESM dictionary for Canvas, WebGL, and runtime scripts.
- `.token-engine-audit.json`: Dual-gate contrast stamp with live Before-vs-After delta scorecard.

### 2. Standalone Subcommands

```bash
# Detect codebase context and initialize tokens.config.json:
npx token-engine init

# Run dual-gate contrast audit against a pre-audit baseline:
npx token-engine audit --tokens tokens --baseline .pre-audit-baseline.json

# Extract colors and generate pre-audit accessibility debt scorecard:
npx token-engine extract --root . --audit-baseline

# Write companion configs (Prettier, Stylelint for Tailwind) without modifying package.json:
npx token-engine scaffold --formatter prettier --linter stylelint --css tailwind --styles-root src/styles --out build
```

Each `skills/<skill>/` also carries its own `SKILL.md` (agent instructions) and whichever of `scripts/`, `templates/`, `assets/`, `references/`, `examples/`, and `agents/` the skill ships — with shared/generated resources added at publication. See `ARCHITECTURE.md` §1. Agents working in this repo should start at `AGENTS.md`.

## Releases

Versioned with changesets (whole-set version in `package.json`). Cut a release:

```bash
npm run changeset   # record each user-visible change as it lands
npm run release     # consume changesets into a version bump
npm run package     # build + write release/ zips + SHA256SUMS.txt
gh release create v<version> release/* --title "v<version>"
```

Artifacts: per-skill packages (`token-engine-<skill>-v<version>.zip`), the full bundle (`token-engine-builder-v<version>.zip`), an optional CycloneDX 1.5 JSON SBOM (`token-engine-builder-v<version>.cyclonedx.json`), and `SHA256SUMS.txt` (plus `SHA256SUMS.txt.minisig` when a release key is present). `release/` is gitignored; artifacts attach to the GitHub release.

Verify downloads: keep `SHA256SUMS.txt` beside the zips, then run `sha256sum -c SHA256SUMS.txt`. Signature authentication (when a release key was present and a `.minisig` ships with the release): verify using `minisign -Vm SHA256SUMS.txt -p release.pub` (the public key is checked in at `release.pub`).

## Contributing

Small, colocated changes: edit `src/skills/<skill>/` or `src/shared/`, run `npm run check`, and update the owning doc in the same commit (`AGENTS.md` for rules, `ARCHITECTURE.md` for design moves). Conventional commits (`type(scope): description`, ≤72 chars, imperative). Never hand-edit `skills/`; commit regenerated output. Planning: see [the roadmap](docs/ROADMAP.md); all `docs/` material is indexed in [docs/README.md](docs/README.md).

## License

MIT — see [LICENSE](LICENSE).
