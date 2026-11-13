# Experiments and Promotion

Load this when saving, reviewing, or promoting a comparison.

## Keep the axes separate

A **Design Variant** (alternative component/template/flow design), an **Interaction State** (default/loading/empty/disabled/error), a **Token Theme** (light/dark/high-contrast), a **Revision** (source-history identity such as a Git commit), and **Conditions** (content fixture + layout viewport) are independent axes. A dark theme, a loading state, and a compact card are not interchangeable "versions." Keep all axes visible in the record; either baseline or candidate may win.

## Saved experiment record (schemaVersion 2)

Store new records as consumer-owned `prototype-workbench/experiments/<id>.json` (reuse an existing equivalent store when one exists). IDs must map to a safe single filename beneath that directory — no path traversal. Validate missing/unknown schema/IDs, preserve existing files on collision, and obtain explicit scope before replacing an existing experiment.

Every version-2 record carries an explicit `specimenId`. Variant and condition IDs alone are not specimen identity: two specimens may reuse the same local variant names. Browser import/reopen accepts only schemaVersion 2 and validates the whole record before touching controls, draft fields, documentation, or preview routes; a rejected record leaves the prior valid comparison unchanged. Normal browser import/reopen never migrates version 1 — including a version-1 record carrying a private `_specimenId` — and never guesses by first matching variants.

Version-1 migration is an agent-performed, separately user-authorized operation: inspect the old record, ask the human to select the target specimen when identity is not explicitly confirmed (an old private field is evidence, not confirmation), validate both alternatives and conditions against that specimen, project only the version-2 fields, preserve the original file, write the new record to an approved `<old-id>-v2.json` (or matching approved ID), and point the registry at it only after verification. On ID collision never overwrite — obtain another explicit ID or replacement scope. No migration command/tool or automatic store rewrite is provided.

```json
{
  "schemaVersion": 2,
  "specimenId": "catalogue-specimen",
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

`specimenId` names the specimen whose metadata owns both compared variant IDs and all condition IDs. `decision.status` is `draft`, `reviewed`, `accepted`, or `rejected`. `chosenVariantId` is `null` until an actual choice; a non-null choice must be one of the two compared alternatives. An accepted decision requires a chosen alternative and non-whitespace human rationale. `sourceRevision: null` means work is not committed — label it visibly uncommitted rather than calling it a named revision. `conditions.viewport.width`/`height` are finite positive numeric layout dimensions (numeric strings and arrays are invalid). `observations` is an array of strings; `title`, `hypothesis`, `tokenSource`, and rationale are strings.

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
