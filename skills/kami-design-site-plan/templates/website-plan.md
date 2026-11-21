# Website Plan

Structural plan for: {project or website name} Status: {proposed | confirmed} — updated {YYYY-MM-DD} Owner: {who confirmed the structure}

Scope: {intended site | prototype-only}

For a prototype-only plan, add these lines and keep the intended-site plan untouched:

- Baseline: {path relative to this file} @ {planRevision}
- Prototype: {owned prototype path}
- Differs from the baseline: {destinations/journeys added, omitted or changed, and why}
- Intended-site requirements and application adoption are unchanged.

## Purpose and audience

What this website is for, who it serves, and what a successful visit changes for them.

## Goals

- {Goal} — {observable success}

## Sources and reference roles

| Source | Kind | Role | Evidence status |
| --- | --- | --- | --- |
| {path, URL or screenshot} | {project / design reference / competitor / inspiration} | {supplies requirements / supplies visual directions / context only} | {observed / estimated / proposed / unknown} |

State which sources prove requirements and which only suggest style. A screenshot never proves a complete site structure.

## Structure

The single `json` block below is the only source of page and journey facts. Do not repeat them as tables or prose; edit the block, then rebuild.

```json
{
  "kind": "website-plan",
  "schemaVersion": 1,
  "title": "{Website name}",
  "entry": "home",
  "pages": [
    {
      "id": "home",
      "label": "Home",
      "type": "landing",
      "required": true,
      "reason": "{goal or obligation this destination serves}",
      "evidence": "proposed",
      "content": "{representative content, or a boundary explanation}"
    }
  ],
  "flows": [
    {
      "id": "primary-journey",
      "label": "{journey name}",
      "goal": "{user goal}",
      "pageIds": ["home"],
      "success": "{observable success}",
      "requiredStates": ["{empty or error state that can block completion}"],
      "boundary": "{external step this prototype cannot own}"
    }
  ],
  "trialPageIds": ["home"]
}
```

Rules:

- Only the fields named in this template are accepted; any other field fails validation.
- `id` and flow `id` are stable kebab-case and are the references used by parents and journeys.
- `parentId` is omitted for root destinations; hierarchy and cycle integrity are validated at build time.
- `required` is `true` for every destination a confirmed journey or obligation needs; every page states a `reason`.
- `type` groups destinations with the same purpose and structure; separate instances of one type are not separate pages.
- `external` marks a boundary the prototype cannot own, such as a payment provider. An external page is required, has boundary text, and never has a renderer.
- `content` describes representative content. `params` records the instance identifier a prototype should deep-link to, for example `{"item":"atlas-14"}`.
- `evidence` is `observed`, `estimated`, `proposed` or `unknown`.
- `entry` names an internal page; it cannot be an external boundary.
- Every flow lists at least one page in `pageIds`, and every id it lists exists in `pages`.
- `trialPageIds` is the representative style-trial subset; it must include `entry` and may not include an external page.
- The block carries no code, renderer names, stage or approval flag. Those belong to the implementation and the humans.

## Rationale

Why these destinations exist, which alternatives were rejected, and anything a reader needs to judge the coverage without repeating the block.

## Open decisions

| Decision | Why it matters | Recommendation | Status |
| --- | --- | --- | --- |
| {question} | {what coverage or journey it changes} | {recommended resolution} | {open / confirmed by {name}} |

Keep genuinely unresolved items visible. Do not close a decision the human has not made. Visual style decisions belong in the prototype's experiment record, not here.

## Structural approval

- Structure confirmed by: {name}
- Date: {YYYY-MM-DD}
- Confirmed scope: {page types and journeys}
- Explicitly out of scope: {deferred destinations, integrations}
- Notes: approval covers structure only; visual style and application adoption remain separate decisions.
