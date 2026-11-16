# Design Workspace

Project-local index for durable design work. It records where each owned artifact lives and who may edit it. It is not a workflow status tracker, and it never duplicates the facts inside the artifacts it links.

## Application target

- Status: not configured
- Authored token root: none
- Token engine: none
- Derived outputs: none
- Bootstrap recipe (optional): none

Replace the `none` values with the project's native paths when adoption is authorized. Keep those artifacts where the application already owns them; do not copy them into this workspace.

## Structural plan

- Primary plan: none
- Additional briefs: none

## Prototypes

| Name | Source                              | Record                                               | Status |
| ---- | ----------------------------------- | ---------------------------------------------------- | ------ |
| —    | prototypes/&lt;name&gt;/src/ | prototypes/&lt;name&gt;/reference-analysis.md | —      |

## Handoffs

| Handoff | From | To  | Outcome |
| ------- | ---- | --- | ------- |
| —       | —    | —   | —       |

## Archive

Historical experiments preserved byte-for-byte and inactive. Do not treat them as current design decisions or rebuild claims.

## Reviews

Owned review workspaces (`plans/<name>/review/`) hold editable presentation sources under `src/` and disposable output under `public/`; fixed snapshots under `reviews/` are immutable exports. Neither is a second structural authority or an approval record.

## Rules

- One editable owner per fact. Plans own structure; prototype records own style evidence and reactions; authored token JSON owns adopted token values; the project-local engine owns derived output. `tokens.config.json` is an optional bootstrap proposal, never a live override.
- Link artifacts by path. Newly written paths are relative to this index's directory (native application paths such as `../app/tokens/`, or absolute on another volume). Do not copy active plans, token trees or decisions into a second file.
- Generated output is disposable: prototype `public/` snapshots, build staging and exported views.
- Structural approval, style acceptance and adoption authorization are separate human decisions. A successful build, valid plan or passing audit supplies none of them.
- When a fact must change in another skill's artifact, send a scoped handoff to its owner instead of editing it in place.
