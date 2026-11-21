# Workspace conventions

Read when you are about to write a path into the index or create an artifact, when an index or record is in an older format, when resolving which plan a prototype binds, or before presenting a plan in a live review or opening the workspace explorer. `entry.md` is the procedure; this file holds the details it points at.

## Folder roles for new consumer artifacts

| Artifact                                                                             | Path                                                  |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Single primary plan                                                                  | `.kami-design/site-plan.md`                           |
| Additional unrelated brief                                                           | `.kami-design/plans/<brief>.md`                       |
| Approved plan for one prototype's scope                                              | `.kami-design/plans/prototypes/<prototype-name>.md`   |
| Unapproved amendment                                                                 | `.kami-design/plans/proposals/<brief>.md`             |
| Review root (authored `src/`, generated `public/`, `review.json`)                    | `.kami-design/plans/<name>/review/`                   |
| Fixed review export                                                                  | `.kami-design/reviews/<name>/<reviewRevision>/`       |
| Prototype (`src/`, `public/`, `reference-analysis.md`, optional `revision-brief.md`) | `.kami-design/prototypes/<name>/`                     |
| Generated client export                                                              | `.kami-design/prototypes/<name>/exports/<timestamp>/` |
| Scoped handoffs                                                                      | `.kami-design/handoffs/`                              |
| Project-local token engine                                                           | `.kami-design/tools/token-engine/`                    |
| Inactive history                                                                     | `.kami-design/archive/`                               |

Authored native application tokens, styles, and build outputs stay where the application owns them; the hub records their paths. Existing nonstandard owned locations are reused and indexed, not migrated without authorization.

## Path notation

Paths newly written in `workspace.md` — including native application and tool paths — are relative to the directory containing that index (`../app/tokens/`, `tools/token-engine/scripts/token-engine.mjs`) or absolute when on another filesystem volume; paths inside review descriptors keep their documented review-root-relative meaning. Read older entries using their stated context; do not rewrite historical records to normalize notation.

## Which plan a prototype binds

For a prototype, resolve what it actually builds against before defaulting to the primary plan: an explicit `--site-plan`, the index's `Bound plan`, or the binding recorded in its `reference-analysis.md`. Older indexes and rows have no `Bound plan` column and may record checkout-root-relative paths such as `.kami-design/plans/<brief>.md`; follow the recorded convention instead of prefixing the hub twice, and read a missing newer field as missing metadata, not as a missing artifact or approval. Ask once only when conflicting artifacts leave the binding genuinely unclear. A single-page experiment stays plan-free.

## Read-only requests and facilitated reviews

A bare request to review a plan, or a question about page scope, is read-only: answer with evidence and a proposal, and write nothing. Presenting a plan through a live, editable review workspace is a facilitated planning review and needs explicit authorization for its workspace/index targets and server, requested once by the owning skill. That authorization covers only creating and serving the derived review; saving presentation edits and recording structural approval remain separate decisions.

## Workspace explorer

A request to see skill handoffs or the workspace's observed artifacts may open the guide's read-only workspace explorer. It is optional inspection, not a prerequisite: it reads the index and recognized metadata, serves no artifact bodies, writes nothing, and grants no approval. Its Recorded, Observed and Unknown wording describes what the view displays and is defined in the guide's reference; those words are not evidence labels.
