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

State the idea, what you will reuse, and the external workspace path. Ask only about decisions the evidence cannot answer. A review-only request ends with findings, not a new workspace.

## 2. Build one working slice

Keep the workspace outside the application and installed skill. Honor an explicit external destination; otherwise reuse or create <project-parent>/<project-name>-workbench/. Derive the workspace name from the consumer project's directory basename, not its npm package name. If the consumer project root cannot be established, ask for it before choosing a destination. Preserve existing work. If the destination has unrelated ownership, ask for another external location rather than overwriting it.

For a new vanilla workspace, use this layout; keep an existing external workspace's framework conventions and create only populated directories:

```text
index.html               Dashboard: Design System / Preview
preview.html             Applied page without developer chrome
components/              Shared component implementations
styles/                  Foundations and component styles
assets/                  Locally stored imagery
reference-analysis.md    Short findings when a reference is supplied
```

Provide a project/actions header and two clearly labeled destinations: **Design System** and **Preview**. Design System shows reference-derived colors, typography, spacing, and the components/states needed for this slice, with component navigation and a component preview. Preview shows one assembled page using those same component implementations and styles, not duplicated markup. It is reachable from the dashboard and directly without developer chrome.

Reuse available tokens and toolchain; an independent sandbox does not require the application's token pipeline. Keep developer chrome, sandbox, and application styles separate. Route requested token generation to design-tokens or the existing token owner.

Save the brief read-back in reference-analysis.md: reference source, observed patterns, inferred choices/unknowns, chosen slice, and imagery source URLs/substitutions. For screenshot-only inputs, name the user attachment as the source when no URL/local image path exists; do not invent one. Approximate colors/type/spacing must be marked as estimates; inspect URL-based CSS when accessible before claiming exact values. Show a compact approximation note in Design System. This is a working interpretation, not a claim to have extracted the reference's complete design system.

Use supplied/reference imagery when available, otherwise find relevant free-stock stand-ins, such as Pexels, Unsplash, or Pixabay. Match the subject, composition, lighting and crop; inspect candidates, download them into assets/, and disclose substitutions in the analysis. Missing originals should not block a look-and-feel prototype or turn photography into text-only cards. If image retrieval fails, try another provider, finish reachable work, and name the image-led portion still unverified.

## 3. Show it working

Serve the workspace and open its real dashboard and direct Preview URLs. Exercise both destinations, component navigation, and the slice's actual interaction at desktop/mobile widths. Check the shared components/styles and image loads/crops in both surfaces. Fix observed failures and name what you could not verify; a screenshot or mounted markup alone is not a functional pass.

Share entry paths, launch command/URLs, editable sources, and running/stopped status. Do not call a standalone page a completed workbench when Design System or Preview is missing.

## 4. Iterate with the human

Summarize what the slice demonstrates and invite feedback. Add variants or broader coverage only for the next question; comparison, experiment records, and production integration stay optional.

Application changes, design acceptance, and Git require the user's instruction; a preview is not approval.
