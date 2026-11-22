# Design System Review — Report

Read when the request is review-only: a report on the token system with no changes.

## Produce the report

One command inspects the project and writes the report. Pass the same paths as in SKILL.md step 1:

```sh
node <engine> diagnose --root . --tokens <tokenRoot> --build <outDir> --spec <recipe> --report <tmpdir>/design-system-review-<timestamp>.html
```

- The JSON diagnosis still prints to stdout: `state`, `findings` (each with `severity`, `title`, `detail`, `evidence` and `next`), `nextActions`, and `audit` with the failing pairs per theme when a token tree exists. Read findings from the JSON; do not parse the HTML.
- The report is one self-contained HTML file: a status table, pipeline and gate status, every finding with its evidence, and the top recommendation. It needs no network.
- Write it to the OS temp directory, never into the project. An existing file is refused unless `--force` is given.
- `diagnose` never writes an audit stamp, tokens or derived outputs.

Do not assemble a report by hand and do not edit the generated HTML. When a finding needs explaining, explain it in chat.

## What the engine cannot see

`diagnose` reports on the recipe, the token tree, the audit and the derived outputs. Add in chat, as evidence lines, what only the project shows: colour or size literals in stylesheets that bypass tokens, application files that import a per-theme stylesheet, and whether the application consumes the consolidated output. Label anything you did not inspect as unknown.

## Missing foundation in a review

When no token tree exists **and** no styles, tokens or brand documents exist, report the missing foundation and its evidence, recommend a separate create task, and end at the report. A proposal belongs to that later task, not to this review.

When no token tree exists but styles or brand evidence do, report that existing system with evidence-backed findings instead; do not present the request as greenfield.

## Presenting the report

Present the top recommendation in chat (one hole, one command), give the report path, and offer exactly two continuations: fix now or stop at the report. No mutation follows from a review-only request without the human's fix-now instruction.
