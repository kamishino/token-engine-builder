# Visual Reference

Load before creating or redesigning a dashboard. This reference records the visual contract distilled from an inspected Reference Site. A descriptive Markdown comparison is context, not a substitute for seeing the supplied example.

## Visual contract

Record a short visual contract from the actually inspected Reference Site before choosing or copying a starter: header/actions, navigation, main-content hierarchy, panels, density, preview framing, and what must remain isolated. Open a supplied local example, screenshot, or URL at its actual desktop/mobile sizes and read the rendered output; do not infer from filenames or descriptions alone.

- **Header / actions:** compact project header with project name and sandbox label, selected breadcrumb, and working main actions (**Open Applied Design System**, **Compare**, **Experiment**). No enormous page-title banner, no inert Publish/Save buttons.
- **Rail navigation:** persistent grouped navigation rail with search, active selection, and scoped scrolling; grouped by definition group or atomic level. On mobile it collapses to a pinned toggle sidebar, never a full rail stacked above the main view.
- **Main hierarchy:** selected title at 28px/600/36px with readable purpose, then a compact viewport/state/variant toolbar, then Preview and Definition cards. Panel titles 18px/600, subsection titles 14px/600; 24px workspace gutters and 4px-derived spacing.
- **Density / panels:** neutral shell/library colors, borders, and focus independent of sandbox/app tokens. Definition is structured (Properties/Slots/States/Token bindings/Source/Composition), not one undifferentiated text blob. Preview and Definition split on wide content containers and stack on narrow containers.
- **Preview framing:** the selected component/design-system view is the primary content at its actual available width and 100% display scale in ordinary Responsive view. Compare is a deliberate, pinned-viewport action within the workspace, not the page's organizing identity; never squeeze a desktop preview into a tiny thumbnail.
- **Isolation:** dashboard chrome, sandbox rendered UI, and current application are separate styling/source owners. A sandbox identity change restyles specimens and the Applied Design System view but never the shell; promotion into the current application is a separate, explicitly authorized step.

## Provenance (read-only)

The inspected Reference Site is the existing PT Tools `apps/storefront/prototype/dist/` build, entry `design-system/index.html`, checked at 1440x900 and 390x844. Reference findings: selected heading 28px/600, Preview/Definition headings 18px/600, subsections 14px/600; default visible specimen uses a 680x844 layout viewport; at 390x844 the specimen iframe is 326px wide with zero horizontal overflow, rendered at its real available width rather than cropped. The Reference Site is read-only: transfer workspace composition and legibility only. Do not redistribute its client assets, bake its local path into the portable skill, or rename that external project. The packaged finished example carries the four neutral images ([workbench-desktop.webp](../examples/design-system/screenshots/workbench-desktop.webp), [workbench-mobile.webp](../examples/design-system/screenshots/workbench-mobile.webp), [preview-desktop.webp](../examples/design-system/screenshots/preview-desktop.webp), [preview-mobile.webp](../examples/design-system/screenshots/preview-mobile.webp)) captured from the Design System Sandbox at 1440x900 and 390x844 from scroll top after resources settle.
