---
name: prototype-workbench
description: "Build an independent design sandbox with Design System and Preview views. Use when exploring reusable components or testing a UI idea from a visual reference without changing the application."
license: MIT
compatibility: ">=node-22.12"
allowed-tools: "Bash Read Write Edit Glob Grep"
---

# Prototype Workbench

A design sandbox makes an idea visible so the human can react to it. Build the smallest useful slice, then iterate from feedback.

## 1. Understand the idea and reference

Inspect the project's structure, components, styles, and preview commands. Open any supplied reference before building. For a URL, inspect the live page and available styles; for a screenshot, distinguish visible patterns from estimated values. Read back the palette roles, typography hierarchy, spacing, layout density, component patterns, and imagery roles as observed, inferred, or unknown. A screenshot's dimensions do not establish its original viewport or mobile behavior.

State the idea, what you will reuse, and the workspace path. Ask only about decisions the evidence cannot answer. A review-only request ends with findings, not a new workspace.

## 2. Build one working slice

Keep the workspace inside the consumer project at the project root's `.prototype-workbench/` directory. Honor an explicit existing workspace only if its ownership is clear; an external location is an explicit exception and must also have a working HTTP preview. Derive the workspace name from the consumer project's directory basename, not its npm package name. If the consumer project root cannot be established, ask for it before choosing a destination. Preserve existing work. If the destination has unrelated ownership, ask for another location rather than overwriting it.

Before writing, confirm with `git ls-files` that the chosen root has no tracked files. If workspace content is already tracked, report that it is not private and ask for a fresh location; never run `git rm --cached`, reset, or rewrite history to make it private. For Git projects, first check `git check-ignore` for the workspace; if it is not ignored, resolve the local exclusion file with `git rev-parse --git-path info/exclude`, append the root-relative escaped rule for the actual workspace without duplicating entries, and verify with `git check-ignore`. Do not change the consumer's tracked `.gitignore`. For non-Git projects, keep the workspace local and state there is no Git exclusion to configure. Local ignore setup and read-only Git inspection are authorized; Git history actions require a separate user instruction. No commit, stage, or deploy is implied.

For a new vanilla workspace, copy the complete starter at [assets/templates/index.html](assets/templates/index.html) (`assets/templates/` tree: `index.html`, `preview.html`, `components/demo.js`, `styles/sandbox.css`) into the workspace. Adapt sample names, styles, and components to the actual reference; preserve existing suitable workbenches and framework conventions. Never call an untouched generic template the requested consumer design.

The starter presents a header with brand and Design System/Preview actions, a nested tree sidebar in a long scrolling styleguide, and a Pages-tree Preview mode with a chrome-free applied page. Basecoat 1.1.0 (pinned CDN) styles only the developer chrome; the sample uses its own scoped styles so consumer colors and type do not restyle the header or sidebar. The default starter pairing is Playfair Display headings with Fira Sans body text and a white/ink/yellow sample palette; treat these as starter defaults to replace from the reference, not a requirement. Use text and ordinary SVG only; no emoji anywhere in generated workspaces.

Reuse available tokens and toolchain; an independent sandbox does not require the application's token pipeline. Keep developer chrome, sandbox, and application styles separate. Route requested token generation to design-tokens or the existing token owner.

Save the brief read-back in reference-analysis.md: reference source, observed patterns, inferred choices/unknowns, chosen slice, and imagery source URLs/substitutions. For screenshot-only inputs, name the user attachment as the source when no URL/local image path exists; do not invent one. Approximate colors/type/spacing must be marked as estimates; inspect URL-based CSS when accessible before claiming exact values. Show a compact approximation note in Design System. This is a working interpretation, not a claim to have extracted the reference's complete design system.

Use supplied/reference imagery when available, otherwise find relevant free-stock stand-ins, such as Pexels, Unsplash, or Pixabay. Match the subject, composition, lighting and crop; inspect candidates, download them into assets/, and disclose substitutions in the analysis. Missing originals should not block a look-and-feel prototype or turn photography into text-only cards. If image retrieval fails, try another provider, finish reachable work, and name the image-led portion still unverified.

## 3. Show it working

Serve the workspace and open its real dashboard and direct Preview URLs. Exercise both destinations, component navigation, and the slice's actual interaction at desktop/mobile widths. Check the shared components/styles and image loads/crops in both surfaces. Fix observed failures and name what you could not verify; a screenshot or mounted markup alone is not a functional pass.

Share entry paths, launch command/URLs, editable sources, and running/stopped status. Do not call a standalone page a completed workbench when Design System or Preview is missing.

## 4. Iterate with the human

Summarize what the slice demonstrates and invite feedback. Add variants or broader coverage only for the next question; comparison, experiment records, and production integration stay optional.

Application changes, design acceptance, and Git require the user's instruction; a preview is not approval.
