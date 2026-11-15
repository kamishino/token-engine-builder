---
'token-engine-builder': minor
---

Organize the design skills around one project-local workspace with explicit owners:

- Add a shared `design/workspace.md` index and handoff shape, authored once under `src/shared/templates/design-workspace/` and packaged into every skill.
- Make the reviewed website plan the single structural source: one typed `json` block, validated at build time; `workbench build --site-plan <file>` supplies page and journey metadata, and `bindWebsitePlan` binds renderers instead of re-declaring structure.
- Add forward and reverse handoff contracts across planning, prototyping, token authoring and setup, including human-only prerequisite handling and sandbox persistence authorization.
- Add the optional, user-invoked `kami-design-guide` routing skill; independent skill entry points remain.
- Migrate authored experiments into `.kami-design/prototypes/`, preserve historical runs byte-for-byte under `.kami-design/archive/`, and stop publishing the sample plan from served assets.
