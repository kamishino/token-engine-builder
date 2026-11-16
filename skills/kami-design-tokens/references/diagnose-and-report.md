# Design System Review — Report Format

Read during Step 1 (Inspect and route) when handling a review-only or diagnostic request that outputs an HTML health report.

The design system review is rendered as a single self-contained HTML file in the OS temp directory (`<tmpdir>/design-system-review-<timestamp>.html`). Tailwind and Mermaid both come from CDNs, paired with a small inline fallback CSS block so the document remains legible offline.

## Scaffold

The report document is a packaged shared template, not inline markup in this reference. Bind `templates/diagnostic-report/document.html` from the resolved installed skill root with the shared `renderKamiTemplate` convention (`ui.ts`): `{{text:...}}` slots are HTML-escaped (project name, timestamps, finding titles/details/evidence, recommendation, command), and `{{html:...}}` slots take already-rendered fragments built from `status-table.html`, `status-row.html`, `pipeline-step.html`, `finding.html` and `evidence-line.html` in the same directory.

Inline the shared vendor stylesheet and shared Kami presentation CSS into the `{{html:vendorCss}}` and `{{html:sharedCss}}` slots so the temporary file needs no network. Represent pipeline/gate status with the semantic ordered list and status table; never add a Mermaid CDN dependency or chart script. Keep the OS temp directory location (`<tmpdir>/design-system-review-<timestamp>.html`) and the review-only no-project-write gate below. No new report CLI command or diagnostic algorithm is added by templating this scaffold.

## Missing foundation in a review

When `state.spec.status === 'missing'` **and** no styles, tokens, or brand documents exist, report the missing foundation and its evidence, recommend a separate create task, and end at the report. Design the proposal and record it in a later explicit create/fix-now task, not within this review request.

When `state.spec.status === 'missing'` but styles or brand evidence exist, report that existing system with evidence-backed findings instead; do not present the request as greenfield.

## Presenting the report

Rendering the HTML is not done. Present the Top Recommendation in chat (one hole, one command), give the report path, and offer exactly two continuations: fix now or stop at the report. No mutation follows from a review-only request without the user's fix-now instruction.
