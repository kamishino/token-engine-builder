# Sitemap review

A read-only review of one website plan: a revision-stamped HTML page plus a FreeMind `.mm` companion. The plan stays the single structural authority; review artifacts are disposable copies and never edit sources.

## Entry conditions

- One agreed source path: the proposed draft or, when the human asks for it, the confirmed plan file. Default to proposed drafts; a confirmed baseline is served or exported only on explicit request.
- Read back the source path and its structural revision before presenting anything (visual read-back gate): the human reacts to a stated revision, not to an unnamed view.
- A review is not approval. Approval is recorded only in the source plan as a structural status with date and decisions. A revised draft shown in review must not be presented as the confirmed baseline.

## Commands

Before running a command, state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

```sh
node <skill-root>/scripts/sitemap-review.mjs export --plan <plan.md> --out <dir>
node <skill-root>/scripts/sitemap-review.mjs serve --plan <plan.md> [--open]
```

`--plan` and `--out` resolve from the current directory. `export` writes `sitemap.html` + `sitemap.mm` into `<dir>`; the directory must not exist or must be empty, and the write is staged then renamed so a failed run leaves no partial output. `serve` binds `127.0.0.1` on an OS-assigned port, prints the URL, and starts no browser on its own.

Exit codes: `0` success or help, `2` usage, `3` refusal (unsafe path, symlink escape, non-empty directory), `5` unreadable or invalid plan, `1` runtime failure. An exit `5` means fix the plan; never review around an invalid one.

## Export: snapshot for the record

1. Run `export` against the agreed source path.
2. Open the actual `sitemap.html` in a browser. Verify the whole page renders untampered: title, source path, revision stamp, full destination hierarchy, per-destination details, journey steps with blocking states, and page-type coverage. Exercise hash selection (`#page=<id>&flow=<id>`), the journey picker, and Back/Forward; an unknown page id must fall back to the entry destination. Snapshot mode opens no network connection.
3. Open `sitemap.mm` in EdrawMind (File → Import) and confirm the sitemap, page-type, and journey structure arrives intact. Record the import result.
4. Keep the snapshot with the revision it shows. A snapshot never changes underneath feedback; re-export for a new revision.

## Serve: live local preview

1. Run `serve` and open the printed URL in a real browser tab — a hidden headless tab never counts as the human opening it.
2. Edit the source plan and save: the browser follows the last-valid rendered view. A valid save replaces it; an invalid save keeps the last-valid view behind an explicit error banner, and a later valid save clears the banner.
3. Confirm the SSE stream stays on `127.0.0.1` with heartbeat comments; loss of connection is visibly marked.
4. With `--open`, the command prints the URL and a review prompt: open the printed URL in a real browser tab and request a human reaction to the last-valid revision — never to proposed or rejected content (reaction gate). Record the outcome as accepted, adjustments applied, or autonomous opt-out stated, then stop. A session without replies proceeds with stated defaults and records which checkpoints were skipped.

## After the reaction

- Accepted: confirm the structure, then write the plan and record the structural status, date, and decisions in the source plan itself.
- Adjustments: revise the affected goals, destinations, or journeys only, keep the rest of the confirmed structure intact, and review the new revision.
- A revision that changes confirmed scope is a proposed amendment until the human confirms it; the confirmed workspace pointer still authorizes implementation.

Never hand-edit review output, never treat a view as approval, and never edit visual style here: structure only. Client feedback arrives through existing channels; there is no client platform, comment import, or live control in this review. Git owns source history; the CLI never stages, commits, or tags.
