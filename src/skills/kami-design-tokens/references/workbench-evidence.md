# Workbench Evidence Handoff

Read this only when the user hands you a workbench revision brief (a DTCG-first trial proposal from `kami-design-prototype`) and asks to adopt it into the application.

## Handoff contract

The workbench hands off accepted style evidence plus explicit adoption authorization, native target paths, typed proposed changes and any known mappings. Adoption authorization covers the named token changes only; it does not authorize a new palette direction, unrelated refactors or a different compiler.

Record it with the packaged `templates/design-workspace/handoff.md` shape and add the affected entries to `.kami-design/workspace.md`. A brief without adoption authorization is evidence to discuss, not permission to generate.

## What a workbench brief is — and is not

- A brief proposes typed before/proposed values at sandbox DTCG paths (`src/tokens/sandbox/*.tokens.json`) with trial settings and measured limits. It is evidence from a design sandbox, not an application token tree and not design approval.
- Never copy sandbox JSON into the application's managed tree. The recorded spec (`tokens.config.json`) stays the brand contract; the brief informs a spec change.

## How to use it as evidence

1. Inspect the brief's paths, typed values, and units. Preserve roles, units, and font families exactly as authored; a value that drops a unit or a family member is a different design.
2. Map each proposed path to the application spec explicitly. Where a sandbox role has no application counterpart, name the unresolved mapping in your context brief instead of inventing a role.
3. Run the normal route: context brief (evidence lines + route + what stays versus changes), agreement, engine generation/audit, measured verification. The brief counts as one evidence line; it does not skip the brief or the audit.
4. Persist whatever is adopted through the spec (`overrides` for remediation), regenerate with the compiler of record, and report the audit honestly. A sandbox compilation pass never proves application accessibility.

Missing pieces (no approved brief, unmapped roles, stale before-values) pause for the user's choice; nothing generates.

## Returning a constraint to the workbench

When the application contract cannot represent a proposed value, stop before generation and return a scoped handoff naming the unrepresentable role or value, the application constraint and the affected decision. The workbench then proposes a scoped revision for the human to approve. Do not silently approximate, borrow a different ramp policy or treat an audit failure as permission to rebuild the sitemap.
