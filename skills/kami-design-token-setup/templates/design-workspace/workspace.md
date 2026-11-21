# Design Workspace

Project-local index for durable design work. It records where each owned artifact lives and who may edit it. It is not a workflow status tracker, and it never duplicates the facts inside the artifacts it links.

## Application target

- Status: not configured
- Authored token root: none
- Token engine: none
- Build command: none
- Derived outputs: none
- Styles root: none
- Bootstrap recipe (optional): none

Replace the `none` values with the project's native paths and build command when setup or adoption is authorized. `Build command` is the script that audits and compiles the authored tree, for example `npm run tokens:build`; `Styles root` is the stylesheet directory and its architecture. Keep those artifacts where the application already owns them; do not copy them into this workspace.

## Structural plan

- Primary plan: none
- Additional briefs: none

## Prototypes

| Name | Source                       | Record                                        | Bound plan | Status |
| ---- | ---------------------------- | --------------------------------------------- | ---------- | ------ |
| —    | prototypes/&lt;name&gt;/src/ | prototypes/&lt;name&gt;/reference-analysis.md | —          | —      |

`Primary plan` is the intended site's authority. `Bound plan` is the plan a prototype actually builds against: normally the primary plan or one of its briefs, and a prototype plan when this experiment was approved with different structure. A prototype plan is an independent approved snapshot, not a synchronized copy; the exact revisions and approval evidence live in the linked record, so the index stays an artifact index rather than a second approval database.

## Handoffs

| Handoff | From | To  | Outcome |
| ------- | ---- | --- | ------- |
| —       | —    | —   | —       |

## Archive

Historical experiments preserved byte-for-byte and inactive. Do not treat them as current design decisions or rebuild claims.

## Reviews

Owned review workspaces (`plans/<name>/review/`) hold editable presentation sources under `src/` and disposable output under `public/`; fixed snapshots under `reviews/` are immutable exports. Neither is a second structural authority or an approval record.

## Rules

- One editable owner per fact. Plans own structure; prototype records own style evidence and reactions; authored token JSON owns adopted token values; the project-local engine owns derived output. `tokens.config.json` is an optional bootstrap proposal, never a live override. An intended-site plan and a prototype plan own different scopes rather than the same facts, which is why one may diverge from the other deliberately.
- Link artifacts by path. Newly written paths are relative to this index's directory (native application paths such as `../app/tokens/`, or absolute on another volume). Do not copy active plans, token trees or decisions into a second file.
- Generated output is disposable: prototype `public/` snapshots, `exports/<timestamp>/` client snapshots, build staging and exported views.
- Structural approval, style acceptance and adoption authorization are separate human decisions. A successful build, valid plan or passing audit supplies none of them.
- When a fact must change in another skill's artifact, send a scoped handoff to its owner instead of editing it in place.
