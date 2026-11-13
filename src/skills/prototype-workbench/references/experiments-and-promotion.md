# Experiments and Promotion

Load this when saving, reviewing, or promoting a comparison.

## Keep the axes separate

A **Design Variant** (alternative component/template/flow design), an **Interaction State** (default/loading/empty/disabled/error), a **Token Theme** (light/dark/high-contrast), a **Revision** (source-history identity such as a Git commit), and **Conditions** (content fixture + layout viewport) are independent axes. A dark theme, a loading state, and a compact card are not interchangeable "versions." Keep all axes visible in the record; either baseline or candidate may win.

## Saved experiment record (schemaVersion 1)

Store new records as consumer-owned `prototype-workbench/experiments/<id>.json` (reuse an existing equivalent store when one exists). IDs must map to a safe single filename beneath that directory — no path traversal. Validate missing/unknown schema/IDs, preserve existing files on collision, and obtain explicit scope before replacing an existing experiment. Do not silently migrate an existing record format.

```json
{
  "schemaVersion": 1,
  "id": "catalogue-layout-density",
  "title": "Compare compact and editorial catalogue layouts",
  "hypothesis": "The editorial layout improves scanning without increasing showcase-page height beyond one viewport at 1440px.",
  "baselineVariantId": "catalogue-compact",
  "candidateVariantId": "catalogue-editorial",
  "conditions": {
    "fixtureId": "catalogue-representative",
    "themeId": "light",
    "stateId": "populated",
    "viewport": { "width": 1440, "height": 900 }
  },
  "sourceRevision": null,
  "tokenSource": "build/tokens.css",
  "observations": [
    "Editorial cards keep prices aligned at 1440px.",
    "The editorial section exceeds the target height on narrow content."
  ],
  "decision": {
    "status": "reviewed",
    "chosenVariantId": null,
    "rationale": "Needs a narrow-layout revision before promotion."
  }
}
```

`decision.status` is `draft`, `reviewed`, `accepted`, or `rejected`. `chosenVariantId` is `null` until an actual choice; a non-null choice must be one of the real alternatives. An accepted decision requires a chosen alternative and human rationale. `sourceRevision: null` means work is not committed — label it visibly uncommitted rather than calling it a named revision. `conditions.viewport.width`/`height` are numeric layout dimensions.

## Save vs export vs commit vs promote

| Operation | Meaning |
|---|---|
| Browser tweak | Temporary in-memory draft; persists nothing. |
| Export/import | Portable draft transfer. Import validates shape/IDs and never executes imported content. |
| Save | The agent validates the record and writes the experiment definition plus agreed candidate source changes as project files. A browser download is never project persistence. |
| Commit | Only on an explicit separate Git request. Save never creates a branch, checkout, commit, tag, or push. |
| Promote | Only on a human decision plus separate scoped promotion instruction. |

Browser draft edits never mutate a fetched saved record/file. Candidate source sits beside existing project conventions reusing common components — never a duplicate whole application per variant.

## Promotion and history

Acceptance alone never mutates production source; promotion is a separate scoped action that integrates only the chosen design into shared source or routes token-input changes back to `design-tokens` and its compiler of record. Rebuild the compiler of record only when token outputs change, then verify representative pages. Preserve rejected alternatives and their observations; do not delete them. No Git operation follows Save or Promote without an explicit separate Git request.

Named variants in current source are not frozen historical builds. A commit hash alone does not materialize historical source. Historical rendering requires real, independently served artifacts; otherwise show "historical preview unavailable" — never present two current renders as a locked baseline. Missing variants, fixtures, assets, themes, or token outputs are visible errors; a stale source or token reference is reported as stale, never claimed reproducible.
