# AGENTS.md — token-engine-builder

> Human-written onboarding. Every line runs in every session — keep it under ~150 lines. Rationale lives in `ARCHITECTURE.md`; this file states rules.

## WHAT — stack and layout

TypeScript + Vite (SSR/Node lib mode) builder that packages colocated AI agent skills. `src/skills/<skill>/` → `skills/<skill>/`, 1:1. Each skill is standalone after copy into an agent's skills directory (for example `~/.agents/skills/<skill>/`; node only, no install).

- `src/shared/` — bundled engine every skill imports, cores only (no argv, no console): `colors.ts` (OKLCH), `scales.ts` (type/spacing), `compiler.ts` + `compiler-*.ts` (Style Dictionary v5), `paths.ts` (portable resolution), `types.ts` (DTCG types), `website-plan.ts` (structural contract). Per-module contracts: `ARCHITECTURE.md` §2.
- `src/workbench/` — prototype-owned runtime (`workbench-*.ts`), imported only by `kami-design-prototype`. It is not shared engine code, and only that skill's freshness depends on it.
- `src/cli/` — unified deterministic CLI (`bin/token-engine` → `skills/kami-design-tokens/scripts/token-engine.mjs`): `index.ts` dispatches through `registry.ts` to one adapter per command in `commands/`. Flags are declared once in `src/shared/cli-flags.ts` and parsed strictly.
- `src/skills/` — the five Kami Design skills; `README.md` owns the inventory, invocation split and per-skill descriptions. Do not restate them here.
- `evals/` — manual agent evaluation cases (behavioral acceptance, graded against written criteria, reported with evidence). Not a CI runner.
- `.kami-design/` — consumer design hub for this checkout (plan, experiment records, handoffs). It is ignored by a repo-local `.gitignore` rule because it is local verification scaffolding derived from the shipped worked example; shipped guidance still treats authored hub files as versionable in consumer projects.
- `scripts/build-all.mjs` — one Vite pass per skill/CLI staged into a temp dir, then atomically published to `skills/` so no shared chunk leaks into published packages.
- `scripts/build-engine.mjs` — staged publishing, per-skill freshness cache under `node_modules/.cache/token-engine-builder/`, resource syncing, `chmod 0o755` on bundles.
- `skills/` — committed built output (1:1 installable packages) for `npx skills add` and release archives; never hand-edit, CI diff-gates it.

## WHY — intent

Tiers: raw values only in `primitive/`; `semantic/` (per-theme, same paths) and `component/` are `{alias}`-only. `audit.mjs` enforces it — exit 0 ships, exit 1 stops.

## HOW — commands (these get used; nothing else is blessed)

```bash
npm install        # all deps are devDependencies — Vite inlines them
npm run check      # typecheck + lint + lint:skills + test + build + lint:css
npm run build      # → skills/<skill>/ via scripts/build-all.mjs (staged, atomic)
npm run deploy     # link skills/* into ~/.agents/skills (default; --dir <path> for others; rebuilds stale, prunes owned dead links)
npx token-engine   # repo-local bin (checkout only); skills bundle skills/kami-design-tokens/scripts/token-engine.mjs
```

Node `>=22.12`. Verification layers, none substituting for another: pure contracts via `npm test` (`node:test` unit tests in `test/`); portable smoke (`lint:css`) proves `skills/*` generation and gold parity; packaged CLI smoke via `scripts/smoke-*.mjs`; behavioral acceptance via the manual cases in `evals/`.

## Hard invariants (never violate; ESLint enforces #1)

1. `colorjs.io/fn` partials only (`ColorSpace`, `sRGB`, `OKLCH`, `to`, `serialize`, `contrastWCAG21`, `parse`); register just `sRGB` + `OKLCH`. Monolithic `colorjs.io` entry is banned.
2. `devDependencies` only. Vite inlines everything; `node:*` stays external.
3. Bundled scripts resolve `templates/` + `assets/` from `import.meta.url` (`paths.ts`), never from `process.cwd()`. User inputs (specs, `--out`) are cwd-relative by design.
4. Tier discipline: no `#hex`/`oklch()`/px literals outside `primitive/`; semantic + component tokens alias only.
5. Agent-facing paths: SKILL.md commands use `<skill-root>` (the folder containing the loaded `SKILL.md`) and `<target-skill-root>` for a handoff target. Never hardcode a home-directory install path; the agent resolves the placeholder, the human substitutes their install folder. Every SKILL.md with a <...-root> command carries the literal-execution guard; lint:skills enforces it.

## Working rules

- Edit source, not output: engine code in `src/shared/` + `src/cli/`, skill content in `src/skills/<skill>/` (`SKILL.md`, `references/`, `assets/`; token templates live in `src/shared/templates/tokens/` and mirror into both skills at build). Never hand-edit `skills/`; commit regenerated output.
- Shared engine code goes in `src/shared/`; skills import it — Rollup inlines it per skill at build time. Prototype-only runtime goes in `src/workbench/`; do not widen `src/shared/` for one skill's internals.
- New CLI flag → update that skill's `SKILL.md` usage line in the same commit.
- Token schema move → update `src/shared/templates` + `compiler.ts` + audit expectations together.
- Build pipeline move → update `vite.config.ts` + `scripts/build-all.mjs` + `ARCHITECTURE.md` §4 together.
- Docs never restate `package.json` scripts or `--help` output — point at them.
- Every user-visible change ships with a changeset file (`.changeset/<name>.md`, patch/minor); `npm run release` consumes them into a version bump.

## Skill lifecycle (adding, renaming, deprecating)

- New skill: folder `src/skills/<slug>/` with `SKILL.md` (`name` = slug, quoted trigger-style `description`, `license`, `compatibility`), `scripts/`, `templates/`, `assets/` as needed. Use `<skill-root>`/`<target-skill-root>` in commands; never hardcode an install directory. Register it: pipeline order words in description, README pipeline + Use sections, ARCHITECTURE diagram if it moves a seam, changeset file. `lint:skills` enforces frontmatter; `check` proves the bundle.
- Rename: move folder + update every reference (grep the old slug, excluding lock) + docs + changeset, one commit, no aliases.
- Deprecate: keep the folder one release with a `deprecated:` frontmatter note and a changeset, remove next release.

## Progressive disclosure (read on demand)

- Build rationale (per-skill passes, SSR/Node `fs` fix, inline token merge): `ARCHITECTURE.md` §4.
- Module contracts (exports per shared file): `ARCHITECTURE.md` §2.
- Token tier + alias rules: `ARCHITECTURE.md` §3.
- Skill runtime contract (entry conditions, exit codes): each `src/skills/<skill>/SKILL.md`.
- Token input contract: `src/shared/types.ts` (`StyleSpec`), enforced by `src/shared/spec.ts`.
- Product priorities and deferred register: `docs/ROADMAP.md`.
- Documentation status taxonomy (maintained / dated / frozen): `docs/README.md`.
- Agent evaluation contract: `evals/README.md`.
