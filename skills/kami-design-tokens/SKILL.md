---
name: kami-design-tokens
description: 'Design, audit, and refactor W3C design tokens. Use when creating palettes, fixing contrast, migrating to OKLCH, setting up dark mode, refactoring raw hexes, or piercing Shadow DOM Web Components.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Tokens

Inspect the project, choose the smallest justified route, apply it with the deterministic engine, then verify the result. The recorded spec (`tokens.config.json`) is the brand contract; the three-tier token tree (primitive → semantic → component) implements it; compiled CSS is the consumption seam.

Project workspace: read `.kami-design/workspace.md` when it exists. It names the canonical plan, experiment records and the project's native application paths. The shared index and handoff shapes ship as build-generated resources under `templates/design-workspace/`; read them when creating or continuing a handoff, and treat the published copies as distribution rather than separately editable protocol.

**Before running a command:** state the resolved value of `<skill-root>`, then substitute it. If you cannot resolve it, stop and ask for the `kami-design-tokens` skill folder. Never run a command containing literal `<` or `>` placeholders. Verify `scripts/token-engine.mjs` exists in the skill root; if missing, stop and report incomplete installation.

## Architecture: Seams and Decoupling

- **Interface:** semantic/component CSS variables in `build/tokens.css` (+ `build/tokens.dark.css`), or the engine output when no target compiler exists.
- **Implementation:** OKLCH math, WCAG 2.1 + APCA dual audit, and three-tier generation inside `token-engine`.
- **Rule:** edit the recorded spec, never generated token files; the engine regenerates them.

## Process

### 1. Inspect and route

Read the request with package/config files, styles, existing spec/tokens, and brand/design documents. Run `node <skill-root>/scripts/token-engine.mjs route --root . --json` (no `--scaffold`); treat its recommendations as evidence, not authorization. For existing, conflicting, or unclear evidence, read [references/discovery-and-evidence.md](references/discovery-and-evidence.md).

Before any project design write or generating command, present a short brief: `"<path>: <fact>"` evidence lines, the route — `create` (establish a missing system), `improve` (preserve and repair), or `review` (report only) — why that route, and what stays versus changes. Never ask for a fact you can read. Conflicting canonical sources pause for the user's choice; nothing generates.

**Done when**: the brief names the route and its evidence, and no project design write has happened yet.

### 2. Choose the smallest justified change

- **Review:** follow [references/diagnose-and-report.md](references/diagnose-and-report.md) and finish. Generation, migration, and palette work stay out of scope.
- **Improve:** read and reuse the canonical spec and compiler. Change only requested fields/roles; preserve palette, type, density, and radii unless changed by request or agreed. Read [references/palette.md](references/palette.md) only when palette creation or adjustment is involved. When the change comes from a workbench revision brief, read [references/workbench-evidence.md](references/workbench-evidence.md) — the brief is sandbox evidence, never an application tree.
- **Create or agreed redesign:** propose a coherent palette and defaults from discovered brand evidence, ask only unresolved choices, read back the proposal, and record it after the reaction. Autonomous requests permit stated defaults, not resolving conflicts or overwriting unrelated work.

**Done when**: the change is agreed or governed by an explicit autonomous request, and its limits are named.

### 3. Apply the selected change

Read [references/token-system.md](references/token-system.md) for the schema contract and [references/engine-and-build.md](references/engine-and-build.md) for engine recipes. Generate and audit deterministically; never hand-author color math. Regeneration of a managed tree is allowed within agreed scope — `--force` only after naming affected outputs and confirming overwritten decisions are reproducible from the spec. Untracked or hand-edited trees pause for adoption approval. Keep remediation in spec `overrides`, use the compiler of record, wire application styles when integration is requested, and create no new `@tokens` package by default.

**Done when**: the agreed change is applied through the engine/compiler, with only scoped regeneration.

### 4. Verify the requested outcome

Read [references/contrast.md](references/contrast.md) when interpreting audit results or remediating overrides. Measure the actual audit, inspect changed application usage, and compare against the context brief: requested defects addressed, no unrelated identity change. For mutation runs, keep the compiler selector and spec when producing the preview, present it, and record the reaction when interactive; when no browser/human response exists, report the absolute preview path and the unverified surface. Never invent acceptance.

**Done when**: measured evidence supports the outcome, preview status is honestly reported, and review-only work left the project unchanged.

## Pre-Yield Checklist

- [ ] Context/route brief preceded every mutation, or a review-only report was produced instead.
- [ ] Audit evidence is measured (not a lightness estimate), and no `--allow-unaudited` bypass was used.
- [ ] Preserved identity and preview/scope claims match the context brief, or remaining gaps are stated.
