# Workbench Evidence Handoff

Read this only when the user hands you a workbench revision brief (a DTCG-first trial proposal from `prototype-workbench`) and asks to adopt it into the application.

## What a workbench brief is — and is not

- A brief proposes typed before/proposed values at sandbox DTCG paths (`src/tokens/sandbox/*.tokens.json`) with trial settings and measured limits. It is evidence from a design sandbox, not an application token tree and not design approval.
- Never copy sandbox JSON into the application's managed tree. The recorded spec (`tokens.config.json`) stays the brand contract; the brief informs a spec change.

## How to use it as evidence

1. Inspect the brief's paths, typed values, and units. Preserve roles, units, and font families exactly as authored; a value that drops a unit or a family member is a different design.
2. Map each proposed path to the application spec explicitly. Where a sandbox role has no application counterpart, name the unresolved mapping in your context brief instead of inventing a role.
3. Run the normal route: context brief (evidence lines + route + what stays versus changes), agreement, engine generation/audit, measured verification. The brief counts as one evidence line; it does not skip the brief or the audit.
4. Persist whatever is adopted through the spec (`overrides` for remediation), regenerate with the compiler of record, and report the audit honestly. A sandbox compilation pass never proves application accessibility.

Missing pieces (no approved brief, unmapped roles, stale before-values) pause for the user's choice; nothing generates.
