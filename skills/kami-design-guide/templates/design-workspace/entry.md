# Workspace first

Shared entry procedure for all Kami Design skills. Read this before any
task-specific questions, commands, server launch, or writes. Installed skill
folders and the skill-builder checkout are never an inferred consumer
workspace.

## Procedure

1. Resolve explicit consumer paths first. A `--workspace`, `--root`,
   `--plan`, or `--site-plan` value from the request or handoff is
   authoritative; resolve it with the CLI's normal cwd-relative rules and
   never upward-search past it. If an explicit path is unreadable or invalid,
   stop that branch with the exact error rather than selecting another hub.
   Never treat an installed skill folder as a consumer project.
2. For an explicit existing review root, read its `review.json` and resolve
   `workspacePath` relative to that root. For an explicit plan or prototype
   path, inspect its containing consumer context and the linked record or
   index. Reuse the existing artifact when ownership is clear; do not
   scaffold a new one merely because the index is absent.
3. Without an explicit hub, inspect the established consumer project root's
   `.kami-design/workspace.md`. For an invocation from a nested directory
   with no established project root, inspect ancestor directories for the
   nearest `.kami-design/workspace.md`, stopping at the enclosing worktree's
   `.git` marker or the home-directory boundary (do not cross either). This is
   bounded read-only discovery; CLIs keep their cwd-relative semantics. Do
   not scan arbitrary siblings or infer a custom hub from a matching filename
   elsewhere. If multiple explicit contexts conflict, or no consumer project
   can be identified, ask one scoped question naming the discovered
   candidates before writing.
4. Read the index and only the artifacts relevant to the request. State the
   resolved project root, hub path, task route, and exact owned edit/output
   targets once. Paths newly written in `workspace.md` — including native
   application and tool paths — are relative to the directory containing that
   index (`../app/tokens/`, `tools/token-engine/scripts/token-engine.mjs`) or
   absolute when on another filesystem volume; paths inside review descriptors
   keep their documented review-root-relative meaning. Read older entries
   using their stated context; do not rewrite historical records to normalize
   notation.

   For a prototype, resolve what it actually builds against before defaulting
   to the primary plan: an explicit `--site-plan`, the index's `Bound plan`, or
   the binding recorded in its `reference-analysis.md`. Older indexes and rows
   have no `Bound plan` column and may record checkout-root-relative paths
   such as `.kami-design/plans/<brief>.md`; follow the recorded convention
   instead of prefixing the hub twice, and read a missing newer field as
   missing metadata, not as a missing artifact or approval. Ask once only when
   conflicting artifacts leave the binding genuinely unclear. A single-page
   experiment stays plan-free.

5. Before new writes, inspect relevant existing plan, review, prototype,
   handoff, and native token/build paths. Reuse one unambiguous matching
   artifact; ask when several unrelated briefs or experiments could be
   intended. Missing linked files, unclear ownership, or contradictory
   canonical pointers stop only that branch. Never guess approval or replace
   missing inputs with a new empty scaffold.
6. If the hub index is absent and the task authorizes artifact creation or
   editing, create only `<hub>/workspace.md` from the packaged
   `workspace.md` template after resolving the root and reporting the target;
   create discipline subdirectories lazily as needed. The writing request
   authorizes this minimal index, not extra structure, style, or adoption
   decisions. If valid owned artifacts already exist, index their paths
   without relocating or copying them. Review-only and guide-only
   invocations inspect and report without hub creation, index edits,
   scaffold/build/server work, or installs. A user-declined hub is never
   created later in the same branch.

   A bare request to review a plan, or a question about page scope, is
   read-only: answer with evidence and a proposal, and write nothing.
   Presenting a plan through a live, editable review workspace is a
   facilitated planning review and needs explicit authorization for its
   workspace/index targets and server, requested once by the owning skill.
   That authorization covers only creating and serving the derived review;
   saving presentation edits and recording structural approval remain
   separate decisions.

   A request to see skill handoffs or the workspace's observed artifacts may
   open the guide's read-only workspace explorer. It is optional inspection,
   not a prerequisite: it reads the index and recognized metadata, serves no
   artifact bodies, writes nothing, and grants no approval.

7. Follow the owning skill's remaining gates. Token setup remains human-invoked
   and its install/seed/config plan gate still precedes those operations; the
   guide routes rather than authors. Tokens stay in the native application
   paths recorded by the hub. A token task does not create placeholder plans
   or prototypes, and a prototype task does not create an application token
   tree.

## Evidence labels

Every Kami Design skill labels a material claim about a project, a reference or a design with one of four words:

| Label       | Means                                                          |
| ----------- | -------------------------------------------------------------- |
| `observed`  | Inspected directly in the project, a loaded reference or a run |
| `estimated` | Inferred from visible material, and labelled as an inference   |
| `proposed`  | Your recommendation, awaiting the human                        |
| `unknown`   | Not determinable from the available material                   |

A review finding uses `observed`, `estimated` or `unknown`; a finding is never `proposed`. A label records how a claim is known. It is not an approval: a recorded human decision is a separate fact. The guide's workspace explorer describes what its view displays with its own Recorded, Observed and Unknown wording, defined in its reference.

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

Authored native application tokens, styles, and build outputs stay where the
application owns them; the hub records their paths. Existing nonstandard
owned locations are reused and indexed, not migrated without authorization.
