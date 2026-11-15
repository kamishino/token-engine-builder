# Kami Design skill structure audit

**Status:** Dated evidence — an inventory and classification for a later standardization discussion, not an approved folder policy or migration plan.
**Access date:** 2026-11-15.
**Local revision inspected:** `79f76d2962e517b259379c89554a473ba8279053`.

## Scope and method

I inventoried the five authored skills under `src/skills/` and their generated packages under `skills/` separately. I listed tracked files with `git ls-files`, read the source skill contracts and metadata, read the relevant build scripts and lint rules, and followed resource consumers. I did not rebuild, install, execute smoke tests, or move files.

The source/package relationship is asymmetric by design. `syncSkillPackages` in `scripts/build-engine.mjs:23-84` copies skill-owned resources and injects shared templates/assets. `scripts/build-all.mjs:109-172` builds one CLI, supplies it to both token packages, and generates prototype resources. A source tree is therefore not expected to be byte-identical to its published package.

## Publication model

| Stage                       | Owner                                                                                                      | Effect                                                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Authored skill input        | `src/skills/<skill>/`                                                                                      | Editable source, plus optional resource folders                                                                         |
| Shared authored templates   | `src/shared/templates/`                                                                                    | Workspace protocol fanned into every package; token seeds into both token packages; full tree into `kami-design-tokens` |
| Shared asset                | `src/shared/assets/tokens.config.example.json`                                                             | Copied to both token packages                                                                                           |
| Built engine                | `src/cli/index.ts` → `scripts/token-engine.mjs`                                                            | Built when either token skill is selected, copied into both                                                             |
| Prototype generated payload | `src/workbench/` → `assets/scaffold/components/color-tools.mjs`; `workbench build` → `assets/templates/**` | Generated package resources; `src/` is not runnable as-is                                                               |
| Published package           | `skills/<skill>/`                                                                                          | Generated, committed install artifact                                                                                   |

The `templates/` name has four distinct roles:

1. Authored project schema — `site-plan/templates/website-plan.md`.
2. Project scaffold/install payload — `token-setup/templates/configs/**` and `templates/styles/**`.
3. Runtime token payload — `tokens/templates/tokens/**` and the shared workspace protocol.
4. Generated served snapshot — `prototype/assets/templates/**` (despite the name, it lives under `assets/`).

The distinction is visible in consumers but not encoded by the directory name. This is a documentation/naming ambiguity, not evidence that any folder should be renamed without a consumer review.

## Per-skill responsibility map

### `kami-design-guide`

Source tree:

```text
src/skills/kami-design-guide/
  SKILL.md
  agents/openai.yaml
```

Published additions: `templates/design-workspace/{workspace,handoff}.md` (shared protocol).

It owns routing and a scoped handoff, not project state. Hand-invoked metadata is explicit in both frontmatter and `agents/openai.yaml`. Absence of scripts/assets/references is legitimate.

### `kami-design-site-plan`

Source tree:

```text
src/skills/kami-design-site-plan/
  SKILL.md
  agents/openai.yaml
  references/planning-and-handoff.md
  templates/website-plan.md
```

Published additions: `templates/design-workspace/*`.

`templates/website-plan.md` is the authored schema authority; `SKILL.md` points to it. Planning is scriptless and has no runtime artifact. The schema shape is also implemented by `src/shared/website-plan.ts:36-84`; this is a deliberate two-copy contract (template plus validator), currently consistent but without an automated parity check.

### `kami-design-prototype`

Source tree (compact):

```text
src/skills/kami-design-prototype/
  SKILL.md
  agents/openai.yaml
  references/                        # 8 files
  scripts/workbench.ts
  assets/examples/{booking,electronics-store,sample-library}/
  assets/scaffold/
    index.html, preview.html
    assets/icons/LICENSE.txt
    components/*.js                  # 17 files; color-tools.mjs is generated
    styles/*.css
    tokens/{sandbox,shell}/**
```

Published additions/changes:

- `scripts/workbench.mjs` replaces the TypeScript entry.
- `assets/scaffold/components/color-tools.mjs` is generated from `src/workbench/workbench-colors.ts`.
- `assets/templates/**` is generated by the packaged workbench build.
- `templates/design-workspace/*` is injected from shared.

`src/skills` is not directly runnable because the generated helper is absent until build. This is intentional and is documented in the build model, but not at the import site. The authored `assets/scaffold` is a project payload, not a reference manual asset.

### `kami-design-tokens`

Source tree:

```text
src/skills/kami-design-tokens/
  SKILL.md
  agents/openai.yaml
  references/                        # 8 files
  assets/                            # empty in source
```

Published additions: `scripts/token-engine.mjs`, `templates/tokens/**`, `templates/design-workspace/**`, `assets/tokens.config.example.json`.

The source has no `templates/` or `scripts/`, yet the package requires both and the workflow invokes both. The empty `src/skills/kami-design-tokens/assets/` has no tracked content and suggests a leftover ownership boundary; it is not a functional resource.

### `kami-design-token-setup`

Source tree (compact):

```text
src/skills/kami-design-token-setup/
  SKILL.md
  agents/openai.yaml
  references/                        # 6 files
  templates/configs/**               # 6 formatter/linter files
  templates/styles/**                # main.scss + 7 folders / 15 partials
  templates/target-README.md
```

Published additions/changes: `scripts/token-engine.mjs` copied from the tokens stage; `templates/tokens/**`; `templates/design-workspace/*`; `assets/tokens.config.example.json`.

The package is installation payload plus engine resources. It is not a standalone setup orchestrator: the human invokes the skill, and the agent copies the engine/resources and writes the reviewed configuration.

## Findings

### Confirmed documentation and packaging drift

The root README corrections from this documentation pass are marked inline. Architecture and marketplace descriptions remain untouched and open for the later structure discussion.

| ID  | Finding                                                                                                                                                                        | Evidence                                                                                                                   | Consumer/effect                                                                     | Confidence                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------- |
| D1  | At inspection time, root README called setup “scriptless” (README corrected in this documentation pass)                                                                        | `README.md` baseline; published `skills/kami-design-token-setup/scripts/token-engine.mjs`; `scripts/build-all.mjs:124-128` | Humans may expect no bundled script even though setup carries one                   | High                                         |
| D2  | At inspection time, root README described the token system as derived from “one recorded spec” (corrected in this pass)                                                        | `README.md` baseline “Why this exists”                                                                                     | Conflicts with authored JSON authority and optional bootstrap recipe                | High                                         |
| D3  | At inspection time, root README named the project hub `design/` (corrected in this pass)                                                                                       | `README.md` baseline hub paragraph; current contracts use `.kami-design/`                                                  | Users may create or search the wrong directory                                      | High                                         |
| D4  | At inspection time, root README resource list omitted `scripts/` (corrected in this pass)                                                                                      | `README.md` baseline resource sentence; packages include scripts                                                           | Readers could not infer that runtime entry points ship                              | High                                         |
| D5  | `ARCHITECTURE.md` claims packages are published 1:1 and lists only four resource types                                                                                         | `ARCHITECTURE.md:132`; `syncSkillPackages` and build injections                                                            | Misstates shared/generated contents and the role of `references/`/`agents/`         | High                                         |
| D6  | `ARCHITECTURE.md` calls setup independently scriptless                                                                                                                         | `ARCHITECTURE.md:134`; published setup package script                                                                      | Docs contradict packaging                                                           | High                                         |
| D7  | Marketplace description advertises Style Dictionary as setup prerequisite                                                                                                      | `.claude/plugin.json:27`; setup contract forbids a second compiler                                                         | Install pickers may mislead users into expecting an external compiler               | High                                         |
| D8  | At inspection time, README/ARCHITECTURE omitted the actual `examples`/`agents`/`evals` inclusion rules (README resource sentence corrected in this pass; ARCHITECTURE remains) | Build copies those when present                                                                                            | Documentation, not a runtime failure                                                | Medium                                       |
| D9  | Roadmap mentions historical “5 skills, 2 buckets” and a two-bundle partition                                                                                                   | `docs/ROADMAP.md:56-68`: these are Selected Shipped Milestones                                                             | Historical descriptions are not current packaging defects; preserve them as history | High                                         |
| D10 | Local `release/` contains old v2.0.0 zip names                                                                                                                                 | ignored local directory, not tracked                                                                                       | Could mislead a maintainer inspecting local artifacts; not a package contract       | High that artifacts exist; effect unverified |

### Ambiguous placement or naming

| ID  | Finding                                                                                                                | Evidence                                                                                                                                            | Effect                                                                                                                        | Confidence                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| S1  | `templates/` means schema, project scaffold, runtime payload and (under `assets/`) generated served snapshot           | Per-skill trees; `workbench-scaffold.ts`                                                                                                            | Authors and agents must infer intent per path; `prototype/assets/templates` vs `prototype/templates` is especially confusable | High                                                                   |
| S2  | Provenance prose varies: “packaged”, “generated resources”, “build-generated resources”                                | Guide/tokens/setup/prototype `SKILL.md` workspace preambles; site-plan reference                                                                    | Readers cannot tell authored-shared from build-injected resources                                                             | High                                                                   |
| S3  | Setup’s `templates/styles/**` and `templates/target-README.md` have no explicit copy/destination instruction in Step 3 | `SKILL.md` Step 3 copies only scripts/tokens/assets; `references/sass-7-1-bem.md` gives guidelines but no destination; grep found no other consumer | Shipped scaffold may not be applied; agent may improvise a destination                                                        | High that no instruction is present; whether intentional is unverified |
| S4  | Source `kami-design-tokens/assets/` is empty while published assets are injected                                       | `find`/`git ls-files`                                                                                                                               | Could suggest an authored asset that does not exist; low functional effect                                                    | High                                                                   |
| S5  | `assets/scaffold/components/{inspector,trials}.js` import `./color-tools.mjs`, which exists only after build           | import sites; `scripts/build-all.mjs:156-172`                                                                                                       | `src/skills` cannot run as-is; intentional, undocumented at import                                                            | High                                                                   |

### Intentional role differences

- Planning-only skills (`guide`, `site-plan`) have no scripts; their absence of runtime is correct.
- Reference counts vary by domain (0/1/6/8/8); symmetry is not a goal.
- Hand-invoked vs model-invoked is deliberate and represented in frontmatter plus `agents/openai.yaml`.
- Only consumer-mutating token skills carry `Pre-Yield Checklist`; prototype's acceptance contract lives in `references/presentation-rules.md` and its later SKILL sections.
- `site-plan` is accurately scriptless.
- `tokens` owns the CLI; `prototype` owns the workbench; `token-setup` receives the engine during publication.
- Prototype scaffold sources and generated served output are separated by source/package boundary and by `src/`/`public/`.

### Unverified concerns

- Whether `allowed-tools` should narrow for the read-only guide or write-one-plan site-plan; current metadata is identical across all five.
- Whether model-invoked packages should omit `policy: allow_implicit_invocation` rather than set `true`; no demonstrated host behavior was inspected.
- Whether setup scaffold/styles are intended for manual copying, future setup logic, or retirement.
- Whether agent or human review actually occurs before release; no maintained merge-review receipt was inspected.
- Whether the duplicated `website-plan` schema will drift; no current mismatch was found.
- Whether local historical release artifacts affect users; they are ignored.

## Candidate conventions for discussion

These are candidates only. No convention below is enforced or approved.

| Resource role            | Candidate convention                                            | Rationale                                                                                               |
| ------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Agent entry              | `SKILL.md` plus `agents/openai.yaml`                            | Required/invoked package surface                                                                        |
| Agent-read instructions  | `references/**`                                                 | Already the linted, progressively disclosed layer                                                       |
| Executable entry         | `scripts/**`                                                    | Supported by the Agent Skills spec and current packages                                                 |
| Authored project schema  | `templates/<artifact>.md`                                       | One readable schema owned by the planning skill                                                         |
| Project scaffold payload | `templates/{configs,styles}/**`                                 | Files the agent applies after review; copy destinations should be explicit                              |
| Runtime token payload    | `templates/tokens/**`                                           | Engine bootstrap data, not a project scaffold                                                           |
| Shared authored protocol | `src/shared/templates/design-workspace/**`                      | One source, documented as fanned out at publish                                                         |
| Generated/served payload | `assets/templates/**` or a clearly documented generated subtree | Avoids conflating authored templates with build output                                                  |
| Examples                 | `assets/examples/**` or `examples/**`                           | Consumer-facing examples, not runtime authority                                                         |
| Skill-local evals        | none currently                                                  | Repo-level `evals/` owns behavioral cases; adding an allowed but unused convention creates dead surface |

Discussion options, without selecting one:

1. **Document roles before renaming anything.** Add a resource-role table to `ARCHITECTURE.md` and use one provenance phrase consistently in skill preambles. Lowest risk; no consumer changes.
2. **Correct packaging claims** in README/ARCHITECTURE/plugin metadata and annotate old roadmap/release artifacts as historical. Fixes user-facing drift without moving resources.
3. **Resolve setup scaffold reachability.** Decide whether `templates/styles/**` and `target-README.md` are copied during setup, used as manual reference, or retired; then state the exact destination/consumer.
4. **Make the source/package asymmetry explicit** beside the scaffold import and the empty source assets directory; do not add a runtime abstraction to hide the build boundary.
5. **Consider metadata narrowing and `policy` parity** only after a host-behavior check; do not change manifests by analogy.
6. **Keep site-plan's schema duplication explicit** or test parity; do not generate a second source of truth without a demonstrated maintenance failure.

No candidate requires empty directories, a new lint rule, a second runtime abstraction, or an identical skeleton.

## Related maintainer research

- [Documentation Research](kami-design-documentation-research.md)
- [Work Patterns Checklist](kami-design-work-patterns-checklist.md)
