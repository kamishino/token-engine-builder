# Prototype Workbench — archived implementation snapshot

Captured 2026-11-13 from the working tree before the single-file simplification cutover.

## Origin mapping

- `src/skills/prototype-workbench/**` → `docs/archive/prototype-workbench/source/**` (42 files, byte-identical)
- `skills/prototype-workbench/**` → `docs/archive/prototype-workbench/package/**` (44 files, byte-identical; includes build-materialized `examples/design-system/index.html` and `specimen.html`)
- `scripts/smoke-prototype-workbench.mjs` → `docs/archive/prototype-workbench/tooling/smoke-prototype-workbench.mjs` (byte-identical)

## Status

Frozen historical material. This snapshot is not an active skill, fallback template, supported command, or runtime dependency. The archived source references the original `src/shared/` tree and is not promised to be relocatable. Nothing in the active repository builds, lints, packages, or executes it.
