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
| —    | .kami-design/prototypes/&lt;name&gt;/src/ | .kami-design/prototypes/&lt;name&gt;/reference-analysis.md | —      |

## Handoffs

| Handoff | From | To  | Outcome |
| ------- | ---- | --- | ------- |
| —       | —    | —   | —       |

## Archive

Historical experiments preserved byte-for-byte and inactive. Do not treat them as current design decisions or rebuild claims.

## Reviews

Generated review views such as diagrams. They restate decisions for reading; they are never the editable source.

## Rules

- One editable owner per fact. Plans own structure; prototype records own style evidence and reactions; authored token JSON owns adopted token values; the project-local engine owns derived output. `tokens.config.json` is an optional bootstrap proposal, never a live override.
- Link artifacts by path. Do not copy active plans, token trees or decisions into a second file.
- Generated output is disposable: prototype `public/` snapshots, build staging and exported views.
- Structural approval, style acceptance and adoption authorization are separate human decisions. A successful build, valid plan or passing audit supplies none of them.
- When a fact must change in another skill's artifact, send a scoped handoff to its owner instead of editing it in place.
