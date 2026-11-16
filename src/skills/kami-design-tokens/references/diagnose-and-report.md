# Design System Review — Report Format

Read during Step 1 (Inspect and route) when handling a review-only or diagnostic request that outputs an HTML health report.

The design system review is rendered as a single self-contained HTML file in the OS temp directory (`<tmpdir>/design-system-review-<timestamp>.html`). It needs no network: template, shared presentation and pinned vendor CSS are inlined.

## Scaffold

The report document is a packaged shared template, not inline markup in this reference. The engine exports the binding helpers, so import them from the same resolved engine path used for the audit (`<engine>`):

```js
const { readKamiUiResources, renderKamiTemplate } = await import('<engine>');
```

`{{text:...}}` slots are HTML-escaped (project name, timestamps, finding titles/details/evidence, recommendation, command); `{{html:...}}` slots take already-rendered source fragments built from `status-table.html`, `status-row.html`, `pipeline-step.html`, `finding.html` and `evidence-line.html` in `<skill-root>/templates/diagnostic-report/`. Pass every project-derived value through a text slot; never paste it into an HTML slot.

Inline the shared vendor stylesheet and shared Kami presentation CSS into the `{{html:vendorCss}}` and `{{html:sharedCss}}` slots. Raw CSS must arrive wrapped in its own `<style>` element (`<style>${css}</style>`), not as bare declarations. Represent pipeline/gate status with the semantic ordered list and status table; no Mermaid, chart script or CDN dependency is added. Keep the OS temp directory location (`<tmpdir>/design-system-review-<timestamp>.html`) and the review-only no-project-write gate below. No new report CLI command or diagnostic algorithm is added by templating this scaffold.

## Missing foundation in a review

When `state.spec.status === 'missing'` **and** no styles, tokens, or brand documents exist, report the missing foundation and its evidence, recommend a separate create task, and end at the report. Design the proposal and record it in a later explicit create/fix-now task, not within this review request.

When `state.spec.status === 'missing'` but styles or brand evidence exist, report that existing system with evidence-backed findings instead; do not present the request as greenfield.

## Presenting the report

Rendering the HTML is not done. Present the Top Recommendation in chat (one hole, one command), give the report path, and offer exactly two continuations: fix now or stop at the report. No mutation follows from a review-only request without the user's fix-now instruction.
