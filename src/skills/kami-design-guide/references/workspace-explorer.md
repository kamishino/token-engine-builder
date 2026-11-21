# Workspace explorer

Read when the human asks to see how the skills connect or what the workspace contains.

A reusable, explicitly launched reading of two different things: the permitted handoffs between the five Kami Design skills, and the artifacts one design workspace actually indexes. It is developer-facing inspection, not a workflow engine, dashboard of completion or approval surface.

## What it may claim

- **Recorded**: text copied from `workspace.md`, a linked plan's explicit fields, or a review descriptor, attributed by path and line.
- **Observed**: a named path exists now, is missing, is unreadable, or is outside the hub; or a linked plan parses and yields a structural revision.
- **Unknown**: anything not represented in supported metadata — including whether a human approved a style, whether an output is current, and whether a server is running.

A valid plan, existing output, `Status` text such as "confirmed", or a successful build never becomes verified approval, implementation completeness or runtime health.

## Command

```sh
node <skill-root>/scripts/workspace-view.mjs serve --workspace <hub>
```

- `<hub>` is the directory containing `workspace.md`; it is required, fixed for the session, and resolved from the current directory. The CLI does not search ancestors or select a hub on its own.
- The server binds an OS-assigned port on `127.0.0.1`, prints the URL only after the first observation and packaged assets load, and serves until interrupted.
- Exit codes: `0` success/help, `2` usage, `3` unsafe root or root-index symlink, `5` missing/invalid index, `1` missing packaged resources or runtime failure.

## What it reads and serves

Reads the index, an indexed plan's typed block (for the structural revision), explicit recognized field names in linked plan/experiment records, and a linked review's `review.json` projection. Files are restricted to regular UTF-8 hub-contained documents of at most 1 MiB; symlinks are not followed.

Serves only the packaged shell, CSS/JS, the static handoff model, and JSON observations. There is no endpoint for artifact bodies, arbitrary paths, mutations or skill execution. `Refresh` re-reads on demand; there is no watcher, polling or server-sent stream.

## Views

- **How skills connect** — five selectable skills with their inputs, owned outputs, human decisions and return paths. Guide routes; structure precedes style; changed destinations return to the planner; accepted evidence reaches tokens only with adoption authorization; missing prerequisites are human-invoked. Conditional and return handoffs are labelled as such.
- **This workspace** — artifacts grouped by owner, with recorded/resolved path, existence, recorded status, source line, plan revision when known, and explicit relation labels (`bound plan`, `associated by index scope`, `record for`, `derived output`, `review of`). `Copy path` copies the resolved path or the labelled recorded text. Application target fields stay visible even when not configured.

The view does not repair ambiguity. Missing or conflicting metadata is shown with its source; the index remains the only authority it reads.

## Presentation

Reuses the packaged Kami presentation and the pinned Basecoat stylesheet, with local tool-chrome role bindings. No remote fonts, frameworks, analytics or consumer token adoption.
