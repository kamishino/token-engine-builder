---
'token-engine-builder': minor
---

Redesign the `kami-design-site-plan` review into a semantic Header/Main/right-Aside/Footer shell shared by all three planning styles, and make workspace-first invocation a shared requirement of all five Kami Design skills:

- One shared entry procedure (`templates/design-workspace/entry.md`) that every skill reads first: resolve the consumer hub, reuse owned artifacts, and create missing workspace state only when the task authorizes writing. Hub index links are hub-relative clickable Markdown and live inside the Reviews section.
- Vertical outline (one indent step per depth, CSS trench guides) and horizontal card map (measured orthogonal SVG connectors) over one hierarchy model, with orientation persisted in the hash, selection/collapse mutual exclusion, and roving-tabindex navigation.
- Token-driven base components (buttons, fields, disclosures, tabs) with measured 4.5:1 button foregrounds, friendly labels with canonical paths in help text, an inspector region form replacing `prompt()` editors, and edit-stable controls that never steal typing focus.
