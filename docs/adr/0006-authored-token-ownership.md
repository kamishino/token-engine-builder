# ADR-0006 — Authored token JSON owns values; the engine owns derived output

Status: accepted (2026-11-15)

## Context

The first version let `generate` populate a token tree from `tokens.config.json`, then `sync --spec` re-generated and retargeted that tree on every run. A reviewed edit could therefore be silently replaced, and the generated tree acted as the de facto authority even after a human approved it. The setup skill also taught consumers to install a target Style Dictionary configuration, creating a second production compiler and a second write path.

## Decision

- `generate` bootstraps a new tree only into an empty destination, never over an existing one.
- `sync` audits and compiles the authored tree; it never creates, retargets, or rewrites token sources.
- Authored DTCG JSON is the only token authority. `tokens.config.json` is an optional bootstrap recipe and metadata carrier, never a live override.
- The bundled `token-engine` is the only compiler. Consumers run a project-local copy; no target Style Dictionary or Terrazzo install is required.
- Templates split into a shared baseline (`primitive/`, `semantic/`, `component/`) and sparse `themes/<name>/` overlays. The compiler emits a Sass bridge (`tokens.scss`) so Sass trees consume the same output without a second token format.
- Provenance checks may report authored drift but must not fail an audit merely because a human edited a source file.

## Consequences

- A reviewed tree survives builds; `--force` refreshes derived outputs only.
- Reviewers must approve a fresh proposal once, then edit JSON directly; re-bootstrapping requires a new destination.
- The skill bundle and setup package carry the engine, so packaging and freshness live in one place.
- The derived-output manifest still protects build artifacts from silent tampering, but no longer doubles as a token lock.
