# Workspace first

Read this before any task-specific question, command, server launch, or write. Installed skill folders and the skill-builder checkout are never an inferred consumer workspace.

## Procedure

1. **Explicit paths win.** A `--workspace`, `--root`, `--plan`, or `--site-plan` value from the request or handoff is authoritative; resolve it with the CLI's normal cwd-relative rules and never upward-search past it. If it is unreadable or invalid, stop that branch with the exact error rather than selecting another hub.
2. **Reuse what the path points at.** For an existing review root, read its `review.json` and resolve `workspacePath` relative to that root. For a plan or prototype path, inspect its containing consumer context and the linked record or index. Reuse the artifact when ownership is clear; an absent index is no reason to scaffold a new one.
3. **Otherwise find the hub.** Inspect the established consumer project root's `.kami-design/workspace.md`. From a nested directory with no established root, inspect ancestor directories for the nearest one, stopping at the enclosing worktree's `.git` marker or the home-directory boundary; cross neither. Discovery is bounded and read-only: never scan siblings or infer a hub from a matching filename elsewhere; CLIs keep their cwd-relative semantics. If explicit contexts conflict, or no consumer project can be identified, ask one scoped question naming the candidates before writing.
4. **Read the index and only the artifacts the request touches.** State the resolved project root, hub path, task route, and owned edit/output targets once. For a prototype, resolve the plan it actually binds before assuming the primary plan.
5. **Inspect before writing.** Check the existing plan, review, prototype, handoff, and native token/build paths the task touches. Reuse one unambiguous match; ask when several unrelated briefs or experiments could be intended. Missing linked files, unclear ownership, or contradictory canonical pointers stop only that branch. Never guess approval or replace missing inputs with a new empty scaffold.
6. **Create only the index, only when authorized.** If the hub index is absent and the task authorizes creating or editing artifacts, resolve the root, report the target, and create only `<hub>/workspace.md` from the packaged template; create discipline subdirectories lazily. The writing request authorizes this minimal index, not extra structure, style, or adoption decisions. Index valid owned artifacts where they are, without relocating or copying them. Review-only and guide-only invocations and scope questions inspect and report: no hub creation, index edits, scaffold/build/server work, or installs. A hub the user declined is never created later in the same branch.
7. **Keep the owning skill's gates.** Token setup stays human-invoked, and its plan gate precedes any install, seed or config change; the guide routes and never authors. Tokens stay in the native application paths the hub records. A token task creates no placeholder plan or prototype; a prototype task creates no application token tree.

Read `conventions.md` beside this file before writing an index path or creating an artifact, for an older index or record format, to resolve which plan a prototype binds, and before a live plan review or the workspace explorer.

## Evidence labels

Label every material claim with one of four words:

| Label       | Means                                                          |
| ----------- | -------------------------------------------------------------- |
| `observed`  | Inspected directly in the project, a loaded reference or a run |
| `estimated` | Inferred from visible material, and labelled as an inference   |
| `proposed`  | Your recommendation, awaiting the human                        |
| `unknown`   | Not determinable from the available material                   |

A review finding uses `observed`, `estimated` or `unknown`; a finding is never `proposed`. A label records how a claim is known; approval is a separately recorded human decision.
