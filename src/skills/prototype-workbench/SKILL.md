---
name: prototype-workbench
description: 'Build an independent design sandbox with Design System and Preview views. Use when exploring reusable components or testing a UI idea from a visual reference without changing the application.'
license: MIT
compatibility: '>=node-22.12'
allowed-tools: 'Bash Read Write Edit Glob Grep'
---

# Prototype Workbench

A design sandbox makes an idea visible so the human can react to it. Build the Design System and Preview, then iterate from feedback. The workflow has five steps: Inspect → Confirm direction → Build → Verify → Review.

## 1. Inspect

Inspect the project's structure, components, styles, and preview commands. Open supplied references. For a URL inspect rendered content and styles; for a screenshot distinguish observed patterns from estimates — stored dimensions are facts, and they never establish the reference's viewport or mobile behavior. Note palette roles, typography hierarchy, spacing, layout density, component patterns, and imagery roles, labeled observed, estimated, proposed, or unknown.

For a visual reference, read [references/reference-to-design-system.md](references/reference-to-design-system.md) before choosing coverage or building. When laying out multiple columns, also read [references/grid-systems.md](references/grid-systems.md) and measure the chosen grid with `node <skill-root>/scripts/workbench.mjs grid --width 1080 --columns 3 --gutter 24`. Resolve `<skill-root>` from the loaded SKILL.md path and substitute it manually; Never run a command containing literal `<` or `>` placeholders.

State the idea, what you will reuse, and the intended workspace. A review-only request ends with findings, not a workspace.

## 2. Confirm direction

Present your interpretation — palette roles, typography hierarchy, spacing/layout density, component structure, and grid — labeled by evidence. Recommend each material choice; flag unknowns. Ask the human to confirm or correct it, and **wait for their reply before building the full Design System**, even when you are confident: a confident inference is not approval. Small labeled comparisons may illustrate a pending choice. Record the confirmed direction in `reference-analysis.md`.

## 3. Build

Read [references/agent-authoring.md](references/agent-authoring.md) before content generation: it is the reached recipe for prompt-specific components, compositions, and interactions. `scaffold` creates the foundation; you create the requested content. There is no runtime prompt flag, and scaffolding never interprets the user's design. Read [references/build-and-tokens.md](references/build-and-tokens.md) before creating or reusing a workspace, authoring tokens, or rebuilding. DTCG sources under `src/tokens/` are the only token authority; Style Dictionary compiles them into the single served pair `build/workbench.js` + `build/workbench.css` under `public/`. Prebuilt preview, `--help` and `grid` run install-free with Node alone; rebuilding edited sources requires an available Vite 8 toolchain (the consumer project or `--toolchain`), reported as a prerequisite when missing — never auto-installed.

Read [references/workspace-and-preview.md](references/workspace-and-preview.md) before starting the preview. Keep the sandbox independent: its own tokens and styles, separate from developer chrome and the application's styles; no application token pipeline required. Scaffold a workspace with the deterministic scaffold command, which copies the editable foundation into `src/` and the prebuilt served output into `public/`; then author project content in `src/` from the confirmed inventory and rebuild into `public/`. Serve `public/`, never the workspace root. Catalog and Preview compose the same implementations, so a recolored starter never counts as the consumer design. Label partial slices with their uncovered inventory. Save the brief read-back in `reference-analysis.md`; approximate values stay marked as estimates.

When a visual reference is supplied, apply the foundation, Forms/interaction, token-ownership and later-adoption guidance in [reference-to-design-system.md](references/reference-to-design-system.md). For prompt-only requests, the component inventory and any form/interaction guidance come from [references/agent-authoring.md](references/agent-authoring.md) instead. Read [references/presentation-rules.md](references/presentation-rules.md) as the central catalog presentation contract (technical chips, uppercase HEX, base ramp step, atomic chips, icon-only Preview controls) and apply it everywhere without restating it. Preserve suitable existing conventions; the starter is an example, not a required framework.

Changing a generated ramp anchor means regenerating the whole family; reach that recipe, picker/slider lifecycle, and measured-consumer path in [references/trials-and-feedback.md](references/trials-and-feedback.md). Specimen evidence is measured on real components: micro validates internal relationships and macro validates page/region composition, not foundations examples alone. Read [references/agent-authoring.md](references/agent-authoring.md) for the spacing-evidence binding contract and [references/presentation-rules.md](references/presentation-rules.md) for specimen presentation; keep evidence out of Preview.
Trial calculator, edit/apply/reset and revision-brief procedures live in [references/trials-and-feedback.md](references/trials-and-feedback.md); it is a proposal handoff, never design approval or a token save.

Keep imagery honest: use supplied, reference, or disclosed free-stock images matched for subject, lighting, and crop; missing originals never turn photography into text-only placeholders. Route token generation to design-tokens or the existing token owner.

## 4. Verify

Follow [references/workspace-and-preview.md](references/workspace-and-preview.md): start the preview yourself, wait for HTTP readiness, open it in a user-visible browser, and exercise navigation, shared components, and interactions at desktop and mobile widths. A screenshot or mounted markup alone is not a functional pass. Report technical verification separately from design review — a pass on mechanics never implies the design is accepted.

Check actual output against the taste gate in [references/presentation-rules.md](references/presentation-rules.md): technical chips on all technical cells, token-only names, primitive-name-only source, uppercase HEX, bold base ramp step, five atomic chips, page-grid region coverage, and icon-only accessible Preview controls.

Prove mechanics, not button states: stored ramps are coherent and do not change when switching 5/9/11 subsets; trial picker, sliders, and numbers synchronize as drafts before Apply/Reset; enabling the page grid paints one measured continuous overlay across agreeing regions; and micro/macro spacing readouts beside real Atomic specimens refresh from applied tokens. A toolbar/status alone is not a passing page-guide check.

## 5. Review

Hand off with clickable dashboard and direct Preview links, the launch command, served root, and running status. Summarize what the slice demonstrates, ask 2–3 concrete visual questions tied to what you see, and wait for feedback before final font selection or design acceptance. Extra variants stay optional; agreed reference coverage is not deferred. Application changes and Git history actions always require the user's instruction.
