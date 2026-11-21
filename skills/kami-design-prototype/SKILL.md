---
name: kami-design-prototype
description: 'Build or review an independent UI sandbox, Design System and multi-page Preview from references or a confirmed website plan, without changing the application. Use for visual exploration, prototype/catalog revisions and prototype interaction reviews; route undecided site structure to kami-design-site-plan.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Kami Design Prototype

A design sandbox makes an idea visible so the human can react to it. Build the Design System and Preview, then iterate from feedback.

Project workspace: resolve the consumer hub and reuse its owned artifacts through the Workspace first procedure below.

## Workspace first

Read `templates/design-workspace/entry.md` from the resolved installed skill root before any task-specific questions, commands, server launch, or writes. Resolve the consumer project, hub, and owned artifacts first and reuse them; create missing workspace state only when the task authorizes writing. Reuse the recorded workspace; never scaffold over owned work.

## Choose the route

- **New workbench** — run Inspect → Confirm direction → Build → Verify → Review in order.
- **Whole website** — a multi-page site, or a request whose coverage matters more than one page. Read `.kami-design/workspace.md` when it exists, then use the confirmed plan it names (normally `.kami-design/site-plan.md`). Without one, load the `kami-design-site-plan` skill and stop at structural approval; with one, reuse its typed structure rather than rediscovering coverage, and pass `--site-plan` on every website rebuild. Stage rules live in [references/website-preview.md](references/website-preview.md).
- **Revision of an owned workspace** — inspect the owned workspace and the direction it already recorded, make the requested bounded change, rebuild, then check the affected catalog and Preview surfaces. Existing approval still holds: skip the direction interview unless the request introduces a new material design decision, and ask rather than guess when ownership or scope is unclear. A handed-off prototype keeps its recorded audience and origin: read the Delivery record in [references/workspace-and-preview.md](references/workspace-and-preview.md) before restarting anything. Changing one default label does not authorize changing its pressed wording, sibling variants, or other occurrences. Update `reference-analysis.md` only where the change alters a recorded row.
- **Review-only** — inspect the existing workspace against the contracts below and return findings. Do not author, rebuild, or start a server; inspect an already-running preview only when the human allows it. Each finding names its file or anchor, the consequence, and whether the evidence is observed, inferred, or unverified. Stop after the findings and their limits: findings are not a workspace.

Both a revision and a review rest on what already exists. Reuse an owned workspace instead of scaffolding a new one, and never treat a fresh scaffold as a revision.

## 1. Inspect

Inspect the project's structure, components, styles, and preview commands. Open supplied references. For a URL inspect rendered content and styles; for a screenshot distinguish observed patterns from estimates — stored dimensions are facts, and they never establish the reference's viewport or mobile behavior. Note palette roles, typography hierarchy, spacing, layout density, component patterns, and imagery roles, labeled observed, estimated, proposed, or unknown. Missing reference material stays unknown; never invent measurements to fill the gap.

For a visual reference, read [references/reference-to-design-system.md](references/reference-to-design-system.md) before choosing coverage or building. When the layout has multiple columns, read [references/grid-systems.md](references/grid-systems.md) before measuring the grid.

For review-only requests, gather the evidence this route needs: the workspace sources, the served snapshot, and any recorded direction. Audit against [references/presentation-rules.md](references/presentation-rules.md) and [references/build-and-tokens.md](references/build-and-tokens.md) rather than executing delivery steps; do not start authoring, rebuilding or a server.

## 2. Confirm direction

Present your interpretation — palette roles, typography hierarchy, spacing/layout density, component structure, and grid — labeled by evidence. Recommend each material choice; flag unknowns. Ask the human to confirm or correct it, and **wait for their reply before building the full Design System**, even when you are confident: a confident inference is not approval. Small labeled comparisons may illustrate a pending choice. Record the confirmed direction, the audience it is for (local review or a client-facing Preview), and the inventory in `reference-analysis.md`, whose schema and evidence vocabulary live in [references/agent-authoring.md](references/agent-authoring.md).

## 3. Build

Read [references/agent-authoring.md](references/agent-authoring.md) before content generation: it is the reached recipe for prompt-specific components, compositions, interactions, the inventory record, and specimen spacing evidence. Reusable components follow [references/native-components.md](references/native-components.md) — typed inputs, native templates and co-located CSS under `src/project/`. `scaffold` creates the foundation; you create the requested content. There is no runtime prompt flag, and scaffolding never interprets the user's design. Read [references/build-and-tokens.md](references/build-and-tokens.md) before creating or reusing a workspace, authoring tokens, or rebuilding: DTCG sources under `src/tokens/` are the only token authority, compiled into the single served pair `build/workbench.js` + `build/workbench.css` under `public/`.

The shipped foundation is already usable: the neutral starter in `src/project/pages/foundation.html` and the shared `src/ui/` snapshot (native templates, presentation CSS, `createUiButton`/`createUiField`, pinned Basecoat) work without a build of your own UI code. Confirm that baseline works, then author the requested design on top. Refining the consumer look is expected after the direction is agreed — keep it inside project-owned templates, styles and DTCG values; never edit `src/ui/vendor/`, shell controllers or another skill's logic to restyle a project. A skin-only change must not require script edits; a genuinely new interaction belongs in the owning project module.

Read [references/workspace-and-preview.md](references/workspace-and-preview.md) before placing or reusing a workspace and before starting the preview. Keep the sandbox independent: its own tokens and styles, separate from developer chrome and the application's styles; no application token pipeline required. Author reusable components and pages in `src/project/` from the confirmed inventory, co-locating each component's TypeScript, template and CSS, rebuild into `public/`, and serve `public/` rather than the workspace root. Catalog and Preview compose the same implementations, so a recolored starter never counts as the consumer design. Partial delivery needs the human's explicit scope; label what it leaves uncovered instead of presenting it as complete. Keep approximate values marked as estimates in `reference-analysis.md`.

When a visual reference is supplied, apply its foundation, Forms/interaction, token-ownership and later-adoption guidance in [reference-to-design-system.md](references/reference-to-design-system.md). For prompt-only requests, the component inventory and form/interaction contract come from [references/agent-authoring.md](references/agent-authoring.md) instead. Read [references/presentation-rules.md](references/presentation-rules.md) as the central catalog presentation contract and apply it everywhere without restating it. Preserve suitable existing conventions; the starter is an example, not a required framework.

For a whole website, author pages through the plan-binding contract in [references/website-preview.md](references/website-preview.md): `src/project/index.ts` exports `website` built by `bindWebsitePlan` from `virtual:workbench-site-plan`, the build is invoked with `--site-plan`, and the catalog gains a developer-facing sitemap and coverage overview. A style trial may leave planned destinations unbuilt; the completed overview may not. Page structure is edited only in the plan, by its owner.

Changing a generated ramp anchor, or applying/explaining a session trial, reaches [references/trials-and-feedback.md](references/trials-and-feedback.md); it is a proposal handoff, never design approval or a token save. Specimen evidence is measured on real components: micro validates internal relationships and macro validates page/region composition, never foundations examples alone.

Keep imagery honest: use supplied, reference, or disclosed free-stock images matched for subject, lighting, and crop; missing originals never turn photography into text-only placeholders. Route token generation to kami-design-tokens or the existing token owner; adopting accepted prototype tokens into the application goes through the adoption handoff in [references/trials-and-feedback.md](references/trials-and-feedback.md).

## 4. Verify

This section belongs to a new workbench or a revision; review-only ends in section 1's findings without it.

Follow [references/workspace-and-preview.md](references/workspace-and-preview.md): start the preview yourself, wait for HTTP readiness, open it in a user-visible browser, and exercise navigation, shared components, and interactions at desktop and mobile widths. A screenshot or mounted markup alone is not a functional pass. Report technical verification separately from design review — a pass on mechanics never implies the design is accepted.

An initial delivery is checked against the full taste gate in [references/presentation-rules.md](references/presentation-rules.md), including measured specimen spacing when the delivery includes spacing evidence, and its composed consumer pages against the consumer composition evidence contract in that same reference. A revision checks what it changed plus the readiness and navigation it could disturb: rebuild, serve, and confirm the edited surfaces in catalog and Preview. Unrelated trial, ramp, fullscreen and page-grid regressions belong to the feature that changed them.

Prove mechanics, not button states. For each feature the delivery includes or the revision touches, the observable behavior must hold where that feature applies: stored ramps stay coherent across the 5/9/11 subsets; trial picker/sliders/numbers synchronize as drafts before Apply/Reset; the page grid paints one measured continuous overlay across agreeing regions when the page grid is part of the work; and spacing readouts beside real specimens refresh from applied tokens when specimens are included. A toolbar or status alone never proves a guide works.

For a confirmed website plan, exercise every agreed journey including blocking empty and error states, confirm that only the declared stage's coverage is available, and check direct page links, Back/Forward and refresh reset. State confirmed structure, style-trial review, pages available and journeys exercised as separate facts; an available page is neither a verified journey nor an accepted design.

## 5. Review

This section likewise hands off a delivered workspace; a review-only request keeps its findings in section 1.

When the human wants a client-facing link, follow the Delivery rules in [references/workspace-and-preview.md](references/workspace-and-preview.md): serve the Preview surface, record the selected origin, and export a static snapshot when asked. A client Preview shows one chosen composition and the agreed controls, with future or alternative specimens left in the local Design System; keep truthful local-only/no-send feedback wherever an action could otherwise imply a real transaction.

Hand off with clickable dashboard and direct Preview links, the launch command, served root, and running status. Summarize what the slice demonstrates, and ask concrete visual questions when a design judgment is still pending; wait for feedback before final font selection or design acceptance. Extra variants stay optional; agreed reference coverage is not deferred. Application changes and Git history actions always require the user's instruction.
