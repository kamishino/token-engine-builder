---
name: prototype-workbench
description: "Build an independent design sandbox with Design System and Preview views. Use when exploring reusable components or testing a UI idea from a visual reference without changing the application."
license: MIT
compatibility: ">=node-22.12"
allowed-tools: "Bash Read Write Edit Glob Grep"
---

# Prototype Workbench

A design sandbox makes an idea visible so the human can react to it. Build the Design System and Preview, then iterate from feedback.

## 1. Understand the idea and reference

Inspect the project's structure, components, styles, and preview commands. Open any supplied reference before building. For a URL, inspect the live page and available styles; for a screenshot, distinguish visible patterns from estimated values. Read back the palette roles, typography hierarchy, spacing, layout density, component patterns, and imagery roles as observed, inferred, or unknown. A screenshot's dimensions do not establish its original viewport or mobile behavior.

For a visual reference, read [references/reference-to-design-system.md](references/reference-to-design-system.md) before choosing coverage or building.

When laying out multiple columns, also read [references/grid-systems.md](references/grid-systems.md). Measure the chosen grid with `node <skill-root>/scripts/grid.mjs --width 1140 --columns 12 --gutter 24`. Resolve `<skill-root>` from the loaded SKILL.md path and substitute it manually. Never run a command containing literal `<` or `>` placeholders.

State the idea, what you will reuse, and the workspace path. Ask only about decisions the evidence cannot answer. A review-only request ends with findings, not a new workspace.

## 2. Build the Design System and Preview

Keep the workspace inside the consumer project at the project root's `.prototype-workbench/` directory. Honor an explicit existing workspace only if its ownership is clear; an external location is an explicit exception and must also have a working HTTP preview. Derive the workspace name from the consumer project's directory basename, not its npm package name. If the consumer project root cannot be established, ask for it before choosing a destination. Preserve existing work. If the destination has unrelated ownership, ask for another location rather than overwriting it.

Before writing, confirm with `git ls-files` that the chosen root has no tracked files. If workspace content is already tracked, report that it is not private and ask for a fresh location; never run `git rm --cached`, reset, or rewrite history to make it private. For Git projects, first check `git check-ignore` for the workspace; if it is not ignored, resolve the local exclusion file with `git rev-parse --git-path info/exclude`, append the root-relative escaped rule for the actual workspace without duplicating entries, and verify with `git check-ignore`. Do not change the consumer's tracked `.gitignore`. For non-Git projects, keep the workspace local and state there is no Git exclusion to configure. Local ignore setup and read-only Git inspection are authorized; Git history actions require a separate user instruction. No commit, stage, or deploy is implied.

For a new vanilla workspace, copy the complete `assets/templates/` tree into the workspace. Then extend and adapt its chapters, sample names, tokens, styles and components from the reference-derived inventory; preserve existing suitable workbenches and framework conventions. The starter is an extension point, never a coverage ceiling or a finished consumer design. For an explicitly requested small slice, label the result partial and state the uncovered inventory.

The starter presents a header with brand and Design System/Preview actions, a nested tree sidebar in a long scrolling styleguide, and a Pages-tree Preview mode with a chrome-free applied page. Basecoat 1.1.0 (pinned CDN) styles only the developer chrome; the sample uses its own scoped styles so consumer colors and type do not restyle the header or sidebar. The default starter pairing is Playfair Display headings with Fira Sans body text and a white/ink/yellow sample palette; treat these as starter defaults to replace from the reference, not a requirement. Use text and ordinary SVG only; no emoji anywhere in generated workspaces.

Reuse available tokens and toolchain; an independent sandbox does not require the application's token pipeline. Present a few evidence-based headline/body font pairings visually, recommend one, allow reversible trials, and wait for explicit user selection. Keep developer chrome, sandbox, and application styles separate. Route requested token generation to design-tokens or the existing token owner.

Save the brief read-back in reference-analysis.md: reference source, observed patterns, inferred choices/unknowns, measured radii/spacing/component anatomy, chosen implementation and imagery sources/substitutions. For screenshot-only inputs, name the user attachment as the source when no URL/local image path exists; do not invent one. Approximate colors/type/spacing must be marked as estimates; inspect URL-based CSS when accessible before claiming exact values. Show a compact approximation note in Design System. This is a working interpretation, not a claim to have extracted the reference's complete design system.

Use supplied/reference imagery when available, otherwise find relevant free-stock stand-ins, such as Pexels, Unsplash, or Pixabay. Match the subject, composition, lighting and crop; inspect candidates, download them into assets/, and disclose substitutions in the analysis. Missing originals should not block a look-and-feel prototype or turn photography into text-only cards. If image retrieval fails, try another provider, finish reachable work, and name the image-led portion still unverified.

## 3. Show it working

Start the preview yourself; never make the human launch a server or open HTML files. Reuse a healthy project dev server only when its actual routes serve this workspace's dashboard, direct Preview, and local modules/styles; start a suitable project command if needed.

For a vanilla workspace without a suitable project server, discover an installed Python 3 runtime in order `python3`, `python`, `py -3` (probe the version first). Start it with `-u -m http.server 0 --bind 127.0.0.1 --directory "<absolute-workspace-path>"`, let the OS assign the port, and read the actual port from its output. Start it as a named long-lived agent service or integrated-terminal task so it survives handoff; never use a synchronous blocking call or a subprocess that dies with the tool call. Do not install Python/packages or create a server script. Never terminate or reconfigure another owner's server.

Wait for readiness before opening the browser: request the dashboard, direct Preview, `components/demo.js`, and `styles/sandbox.css` (or their framework equivalents) over HTTP and require successful responses of the correct kinds, not an HTML fallback for module/style paths. Then automatically open the ready dashboard URL in a user-visible browser. With Python, reuse its prefix with `-m webbrowser -t "<actual-dashboard-url>"`; otherwise use the platform's standard URL opener (`powershell -NoProfile -Command Start-Process` on Windows, `open` on macOS, `xdg-open` on Linux). A hidden headless tab is not the human opening. Exercise both destinations, component navigation, and the slice's actual interaction at desktop/mobile widths. Check shared components/styles and image loads/crops in both surfaces. Compare the rendered catalog and Preview against the reference inventory: recolor-only output, a wrong typeface family, generic cards in place of domain components, absent imagery, or omitted observed regions fail fidelity even when navigation works. Fix observed failures and name anything unverified; a screenshot or mounted markup alone is not a functional pass. Never claim completion from `file://`; module imports require HTTP.

Leave the review server running after checks and handoff; close only temporary automation tabs and disposable test services. Stop an owned server only when the user asks, it failed, or it is no longer the selected preview. If the environment cannot keep any server alive, state that limitation and give the actual restart command instead of claiming an available preview.

## 4. Iterate with the human

Lead the handoff with clickable dashboard and direct Preview HTTP links, then the actual launch command, served root, running/reused status, and—for an owned service—its handle and stop command. Summarize what the slice demonstrates and invite feedback. Extra variants, experiments and broader coverage beyond the agreed inventory stay optional; required reference coverage is not deferred.

Application changes, design acceptance, and Git require the user's instruction; a preview is not approval. Local preview startup/opening and read-only Git inspection are part of this skill; Git history actions are not.

