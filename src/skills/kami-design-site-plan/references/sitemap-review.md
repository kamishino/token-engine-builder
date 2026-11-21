# Sitemap review

Read before scaffolding, building, serving or exporting a review workspace.

A connected, editable planning view of one website plan: revision-identified HTML plus a FreeMind `.mm` companion. The plan stays the single structural authority; the workspace holds editable presentation sources and disposable output, and snapshots are immutable once shared.

## Entry conditions

- One agreed source path: the proposed draft or, when the human asks for it, the confirmed plan file. Default to proposed drafts; a confirmed baseline is served or exported only on explicit request.
- Authorize the planning-file paths separately from structural approval. An explicit request to create or revise these files covers that scope; ask only when ownership or the path is unclear.
- Read back the workspace root, source path, plan revision, and review revision before presenting anything (visual read-back gate): the human reacts to a stated revision, not to an unnamed view.
- Scaffold the agreed plan into `<hub>/plans/<name>/review/`, serve that root live, and open the actual rendered UI; never describe a view you did not open.
- Authorization to create and serve the review does not authorize presentation saves or structural confirmation.
- Scaffold or serve only the agreed source path, defaulting to proposed drafts. Saved presentation edits change planning sources, never plan structure or approvals.
- A review is not approval. Approval is recorded only in the source plan as a structural status with date and decisions. A revised draft shown in review must not be presented as the confirmed baseline.

## Commands

Before running a command, state the resolved value of `<skill-root>`, then substitute it. Never run a command containing literal `<` or `>` placeholders.

```sh
node <skill-root>/scripts/sitemap-review.mjs inspect --plan <plan.md> [--json]
node <skill-root>/scripts/sitemap-review.mjs scaffold --plan <plan.md> [--workspace <hub>] [--name <kebab-name>]
node <skill-root>/scripts/sitemap-review.mjs build --root <review-workspace>
node <skill-root>/scripts/sitemap-review.mjs serve --root <review-workspace>
node <skill-root>/scripts/sitemap-review.mjs export --root <review-workspace> [--out <empty-directory>]
```

`--plan`, `--workspace`, `--root`, and `--out` resolve from the current directory. `inspect` validates the plan and prints its revision and structural counts without creating or touching a workspace. None of these commands creates or edits the plan itself. The default hub is cwd-relative `.kami-design`; the review root is `<hub>/plans/<name>/review/`. `export` without `--out` writes to `<hub>/reviews/<name>/<full-reviewRevision>/`.

Review names derive from the plan filename, so a proposal at `plans/proposals/<brief>.md` would collide with the baseline's `<brief>` review. Scaffold proposals with `--name <brief>-proposal`; reuse an existing matching proposal review instead of inventing a numbered alias or overwriting the baseline workspace.

Exit codes: `0` success or help, `2` usage, `3` refusal (unsafe path, symlink escape, occupied destination, concurrent save), `5` unreadable or invalid plan/presentation, `1` runtime failure. An exit `5` means fix the sources; never review around an invalid workspace.

## Scaffold: an organized workspace

1. Run `scaffold` against the agreed source path. It copies editable presentation sources (`review-document.html`, `review.css`, `review.js`, the shared `ui/` snapshot, `common-page-types.json`, three style shells with token trees), generates a schematic for every internal plan type, builds `public/`, and links the review from the hub index.
2. Confirm authored sources live under `src/` and generated output under `public/`; the plan stays outside the replaceable root.
3. The hub index gains a delimited block per review name linking the plan, the editable root, the public HTML, and each snapshot with revisions. It is an artifact index, not an approval database.

## Serve: live local preview with explicit saves

1. Run `serve` and open the printed URL in a real browser tab — a hidden headless tab never counts as the human opening it.
2. Verify the whole workspace renders: header with plan and review revisions, connected org-chart hierarchy with expand/collapse, page-type gallery with in-plan and common-pattern tabs, schematic region editor, journeys with highlighting, appearance controls with Save/Reset, and download/import controls.
3. Edit a source (plan, template, tokens) and save: the browser follows the last-valid rendered view. A valid save replaces it; an invalid save keeps the last-valid view behind an explicit error banner, and a later valid save clears the banner.
4. With unsaved browser changes, an external update shows a conflict banner: reload explicitly or keep editing. A Save whose base revision is stale fails with conflict instead of clobbering. A successful Save adopts the returned revision and compiled presentation in place; repeated saves from the same page need no reload, and your own save is not reported as an external change.
5. Confirm the SSE stream stays on `127.0.0.1` with heartbeat comments; loss of connection is visibly marked.
6. Use Save for owned presentation sources only (appearance, selected style, region layouts). Reset discards all unsaved presentation edits. Neither touches the plan, snapshots, or Git state.
7. Request a human reaction and record it as accepted, adjustments applied, or autonomous opt-out stated (reaction gate). Never treat the review as approval and never imply implementation approval.

Region edits are proposed schematic information. They never add, remove, or reparent destinations, change required flags, or confer structural approval.

## Export: immutable snapshots

1. Run `export` against the saved workspace. A missing saved schematic for any internal type fails the export; add and save the template first.
2. Open the exported `sitemap.html` in a browser. Verify the whole page renders untampered: title, source, both revisions, full hierarchy, details, journeys, type schematics. Exercise tabs, hash selection (`#view=`, `#page=<id>`, `#flow=<id>`, `#type=<label>`), and Back/Forward; an unknown page id must fall back to the entry destination. Snapshot mode opens no network connection.
3. Open `sitemap.mm` in EdrawMind (File → Import) and confirm the sitemap, page-type, and journey structure arrives intact. Record the import result.
4. Keep the snapshot with the revision it shows at `.kami-design/reviews/<name>/<reviewRevision>/`. A snapshot never changes underneath feedback; a repeat export refuses rather than overwriting.
5. Verify snapshot downloads work offline: open the downloaded HTML through `file://` with network blocked, exercise controls, import a presentation, and reopen the downloaded file. No live credentials may be required.

## After the reaction

- Accepted: confirm the structure, then write or update the plan and record the structural status, date, and decisions in the source plan itself.
- Adjustments: revise the affected goals, destinations, or journeys only, keep the rest of the confirmed structure intact, and review the new revision.
- A revision that changes confirmed scope is a proposed amendment until the human confirms it; the confirmed workspace pointer still authorizes implementation.

Never hand-edit a shared snapshot, never treat a view as approval, and never edit application styling here: structure and planning presentation only. Client feedback arrives through existing channels; there is no client platform, comment import, or live control in this review. Git owns source history; the CLI never stages, commits, or tags.
