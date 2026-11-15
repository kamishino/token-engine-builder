---
'token-engine-builder': minor
---

Rename the skill family to Kami Design and move shared project state under `.kami-design/`:

- Install changes: `design-guide` → `kami-design-guide`, `website-planning` → `kami-design-site-plan`, `prototype-workbench` → `kami-design-prototype`, `design-tokens` → `kami-design-tokens`, `setup-pre-tokens` → `kami-design-token-setup`. Clean cutover: no alias skill folders. `npx skills update` refreshes current names but does not delete an old-name install; deploy-owned links are pruned by `npm run deploy`.
- Unchanged by design: repository/package name `token-engine-builder`, the `token-engine` and `workbench.mjs` commands, native application token paths, and the `.workbench-output.json` owner value `prototype-workbench` (a persisted format, not a brand label).
- Consumer workspace: the shipped hub is now `.kami-design/` (`workspace.md`, `site-plan.md`, `plans/`, `prototypes/`). Authored hub artifacts stay versionable; generated output underneath stays ignored. This checkout ignores its own hub: it is local verification scaffolding derived from the shipped worked example.
- Prototype runtime moves to `src/workbench/`; only the prototype package's build freshness tracks it.
- Agent evaluation cases move to `evals/`, distinct from `test/` unit contracts and `scripts/smoke-*.mjs` packaged integration proof. Superseded briefs, reviews and explainers move to `docs/archive/` with their contents preserved.
