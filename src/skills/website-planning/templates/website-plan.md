---
name: website-planning
---

# Website Plan

Structural plan for: {project or website name} Status: {proposed | confirmed} — updated {YYYY-MM-DD} Owner: {who confirmed the structure}

## Purpose and audience

What this website is for, who it serves, and what a successful visit changes for them.

## Goals

- {Goal} — {observable success}

## Sources and reference roles

| Source | Kind | Role | Evidence status |
| --- | --- | --- | --- |
| {path, URL or screenshot} | {project / design reference / competitor / inspiration} | {supplies requirements / supplies visual directions / context only} | {observed / estimated / proposed / unknown} |

State which sources prove requirements and which only suggest style. A screenshot never proves a complete site structure.

## Sitemap

```text
{entry page}
├── {child page}
│   └── {grandchild page}
└── {child page}
```

Parent relationships mirror the inventory `Parent ID` column. External boundary steps appear in journeys, not as internal destinations.

## Page inventory

| ID | Parent ID | Label | Page type | Required? | Reason / goal | Ownership | Evidence | Representative content |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | — | Home | Landing | yes | {goal} | internal | {observed/proposed} | {content} |

Rules:

- `ID` is stable kebab-case and is used by the sitemap and journeys.
- `Parent ID` is `—` for the entry page only.
- `Page type` groups destinations with the same purpose and structure; separate instances of one type are not separate rows.
- `Required?` is `yes` for every destination a confirmed journey or obligation needs. A required row must state a reason.
- A reason may name an obligation and its owner (for example "legal review owns the privacy notice"); the obligation stays visible in Open decisions while its content is unresolved.
- `Ownership` is `internal` or `external boundary`.
- `Evidence` is `observed`, `estimated`, `proposed` or `unknown`.
- `Representative content` also records the instance identifiers a prototype should deep-link to (for example `?item=atlas-14`), so one page type is not mistaken for one page.

## Journeys and required states

| ID | User goal | Entry page | Steps (page / action / state) | Success condition | Required empty and error states | External boundary |
| --- | --- | --- | --- | --- | --- | --- |
| browse-to-purchase | {goal} | home | home → listing → product → cart → checkout → confirmation | {observable outcome} | {empty cart, invalid input, ...} | {payment provider, ...} |

## Representative style-trial set

Pages selected for a first visual pass, with the variety each one exercises.

| Page ID | Why it is representative                       |
| ------- | ---------------------------------------------- |
| home    | {highest-level composition and primary action} |

This set is a trial subset. The confirmed inventory above still defines completion.

## Open decisions

| Decision | Why it matters | Recommendation | Status |
| --- | --- | --- | --- |
| {question} | {what coverage or journey it changes} | {recommended resolution} | {open / confirmed by {name}} |

Keep genuinely unresolved items visible. Do not close a decision the human has not made.

## Structural approval

- Structure confirmed by: {name}
- Date: {YYYY-MM-DD}
- Confirmed scope: {page types and journeys}
- Explicitly out of scope: {deferred destinations, integrations}
- Notes: approval covers structure only; visual style and application adoption remain separate decisions.
