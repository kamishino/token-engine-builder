# ADR-0005 — Kami Design naming, hidden project hub, and stable technical identities

Status: accepted (2026-11-15)

## Context

The five installable skills had grown into a family with no family name and inconsistent
naming: a routing role (`design-guide`), a planning activity (`website-planning`), a
sandbox artifact (`prototype-workbench`), a domain concept (`design-tokens`) and a
prerequisite ordering label (`setup-pre-tokens`). A user reading an install list could not
tell that they belong together, and each slug collided with generic vocabulary ("design
tokens", "website planning") that other projects also use.

The same name problem applied to the consumer workspace: the shipped hub directory was
`design/`, a very common consumer path, so adopting the skills could silently collide with
an existing `design/` folder in the target project.

## Decision

1. **One family name with a full namespace.** The family is **Kami Design**; installable
   skills are `kami-design-guide`, `kami-design-site-plan`, `kami-design-prototype`,
   `kami-design-tokens`, `kami-design-token-setup`. Skill frontmatter `name` matches its
   directory, so invocation and discovery follow the same string. Renames land in one
   clean cutover: no alias folders, no dual names.
2. **The consumer hub becomes `.kami-design/`.** The dot-prefixed directory marks it as
   tool-owned project state that a human rarely browses, and it is far less likely to
   collide with an existing folder. Dot-prefix does _not_ mean "generated, therefore
   ignored": authored decisions and experiment inputs stay versionable, while generated
   output underneath stays ignored.
3. **Stable technical identities do not ride the brand.** The repository/package name
   `token-engine-builder`, the `token-engine` and `workbench.mjs` commands, native
   application token paths, release signing identity, and the persisted
   `.workbench-output.json` owner value `prototype-workbench` all stay unchanged. The owner
   value is a protocol fact written into already-published workspaces; renaming it would
   orphan them for cosmetic consistency.
4. **Evaluation cases get their own home.** Agent-behavior acceptance scenarios live in
   `evals/` because they are graded manual runs, not deterministic CI: `test/` holds unit
   contracts, `scripts/smoke-*.mjs` hold packaged integration proof, and neither proves
   how an agent reads a skill.
5. **Prototype runtime is not shared engine code.** The `workbench-*` modules move to
   `src/workbench/`, and only the prototype package's freshness depends on them.

## Consequences

- Installs, plugin manifests and docs must be updated as a set; a partial rename leaves a
  package that cannot resolve its own `name`.
- Old-name installations are the user's to remove. `npx skills update` refreshes current
  names only; deploy-owned links are pruned by deploy, copied installs are not.
- `docs/`, `README.md` and `AGENTS.md` must not restate a skill inventory that drifts;
  they point at `README.md` for the current list.
- The historical archive keeps original names and paths. Rewriting it would destroy the
  provenance that makes it worth keeping.
