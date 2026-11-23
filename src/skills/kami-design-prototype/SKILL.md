---
name: kami-design-prototype
description: 'Build or review a design prototype: a mockup, style exploration or clickable multi-page preview from a screenshot, URL, prompt or confirmed site plan, in a sandbox that never changes the application. Not for deciding which pages a site needs; that is kami-design-site-plan.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Prototype

A design sandbox makes an idea visible so the human can react to it. Build the Design System and Preview, then iterate from feedback.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, server launch, or writes, and follow it. Reuse the recorded workspace; never scaffold over owned work.

## Routes

Pick the route, then read only the references it names, in full, before acting on them. A link from one reference to another is a see-also pointer, never a required read: this table decides what to load.

| Route | Read |
| --- | --- |
| New prototype from a prompt | [agent-authoring](references/agent-authoring.md), [build-and-tokens](references/build-and-tokens.md), [workspace-and-preview](references/workspace-and-preview.md), [presentation-rules](references/presentation-rules.md), [native-components](references/native-components.md) |
| New prototype from a visual reference | The row above, plus [reference-to-design-system](references/reference-to-design-system.md); [grid-systems](references/grid-systems.md) only when the layout has multiple columns |
| Whole website | The matching new-prototype row, plus [website-preview](references/website-preview.md) |
| Revision of an owned workspace | [build-and-tokens](references/build-and-tokens.md), [workspace-and-preview](references/workspace-and-preview.md), plus the one reference that owns the changed surface |
| Review-only | [presentation-rules](references/presentation-rules.md), [build-and-tokens](references/build-and-tokens.md) |
| A session trial, a ramp anchor change, or adopting tokens into the application | [trials-and-feedback](references/trials-and-feedback.md) |
| A client-facing link or export | Delivery in [workspace-and-preview](references/workspace-and-preview.md) |
| An older workspace, or a suspected shell defect | "Keep the shell current" in [workspace-and-preview](references/workspace-and-preview.md) |

- **New prototype** runs steps 1–5 in order.
- **Whole website** is a multi-page site, or a request whose coverage matters more than one page. Use the confirmed plan the workspace index names. Without one, load the `kami-design-site-plan` skill and stop at structural approval. With one, reuse its typed structure rather than rediscovering coverage, and pass `--site-plan` on every rebuild.
- **Revision** inspects the owned workspace and its recorded direction, makes the requested bounded change, rebuilds, then checks the affected catalog and Preview surfaces. Existing approval still holds: skip step 2 unless the request introduces a new material design decision, and ask rather than guess when ownership or scope is unclear. Changing one default label does not authorize changing its pressed wording, sibling variants, or other occurrences. Update `reference-analysis.md` only where the change alters a recorded row. A handed-off prototype keeps its recorded audience and origin: read its Delivery record before restarting anything. For a component change that starts from a catalog specimen, use "Find the file that owns a specimen" in [agent-authoring](references/agent-authoring.md) to locate the implementation.
- **Review-only** inspects the existing workspace, its served snapshot and its recorded direction against the two contracts and returns findings. Do not author, rebuild, or start a server; inspect an already-running preview only when the human allows it. Each finding names its file or anchor, the consequence, and whether the evidence is observed, estimated, or unknown. Stop after the findings and their limits; steps 2–5 do not apply.

A revision and a review rest on what already exists: never treat a fresh scaffold as a revision.

## 1. Inspect

Inspect the project's structure, components, styles, and preview commands, and open supplied references. For a URL inspect rendered content and styles. For a screenshot distinguish observed patterns from estimates: stored dimensions are facts, and they never establish the reference's viewport or mobile behavior. Label palette roles, typography hierarchy, spacing, layout density, component patterns, and imagery roles observed, estimated, proposed, or unknown. Missing reference material stays unknown; never invent measurements to fill the gap.

**Done when**: every material claim carries an evidence label, and the route's references are read.

## 2. Confirm direction

Present your interpretation — palette roles, typography hierarchy, spacing/layout density, component structure, and grid — labeled by evidence. Recommend each material choice; flag unknowns. Ask the human to confirm or correct it, and **wait for their reply before building the full Design System**, even when you are confident: a confident inference is not approval. Small labeled comparisons may illustrate a pending choice.

**Done when**: the human confirmed or corrected the direction, and `reference-analysis.md` records the direction, the audience (local review or a client-facing Preview) and the inventory.

## 3. Build

`scaffold` creates the foundation; you create the requested content, and scaffolding never interprets the user's design. DTCG sources under `src/tokens/` are the only token authority, compiled into the single served pair `build/workbench.js` + `build/workbench.css` under `public/`. Author components and pages in `src/project/` from the confirmed inventory, rebuild into `public/`, and serve `public/` rather than the workspace root.

Keep the sandbox independent: its own tokens and styles, separate from developer chrome and the application's styles, with no application token pipeline required. Catalog and Preview compose the same implementations, so a recolored starter never counts as the consumer design. Partial delivery needs the human's explicit scope; label what it leaves uncovered instead of presenting it as complete. For a whole website, a style trial may leave planned destinations unbuilt; the completed overview may not.

**Done when**: the build succeeds, `public/` holds the served pair, and every inventory item is built or labelled uncovered.

## 4. Verify

Start the preview yourself, wait for HTTP readiness, open it in a user-visible browser, and exercise navigation, shared components, and interactions at desktop and mobile widths, following "Prove it" in workspace-and-preview. A screenshot or mounted markup alone is not a functional pass.

An initial delivery is checked against the full taste gate in presentation-rules. A revision checks what it changed plus the readiness and navigation it could disturb. A website also passes the Verify list in website-preview, exercising every agreed journey including its blocking empty and error states.

Report technical verification separately from design review: a pass on mechanics never implies the design is accepted.

**Done when**: every promised interaction was exercised in catalog and Preview, and the report states what was verified and what remains unverified.

## 5. Review

Hand off with clickable dashboard and direct Preview links, the launch command, served root, and running status. Summarize what the slice demonstrates, and ask concrete visual questions when a design judgment is still pending; wait for feedback before final font selection or design acceptance. Extra variants stay optional; agreed reference coverage is not deferred.

**Done when**: the human has the links and the open questions, and the server is left running or its restart command is stated.

## Rules

- Never edit a shell file: not `src/ui/vendor/`, shell controllers or another skill's logic to restyle a project, and not to add an icon or a font, which are project inputs. A skin-only change must not require script edits.
- Page structure is edited only in the plan, by its owner; route changed destinations or journeys to `kami-design-site-plan`.
- A trial, a ramp change or a revision brief is a proposal, never design approval or a token save.
- Route token generation to `kami-design-tokens` or the existing token owner. Adopting accepted prototype tokens into the application goes through the adoption handoff in trials-and-feedback.
- A request only to inspect the application's tokens needs no prototype: route it to `kami-design-tokens`, whose `build --visualizer` emits the Token Visualizer (`visualizer.html`).
- Keep imagery honest: use supplied, reference, or disclosed free-stock images matched for subject, lighting, and crop; missing originals never turn photography into text-only placeholders.
- Application changes and Git history actions always require the user's instruction.
