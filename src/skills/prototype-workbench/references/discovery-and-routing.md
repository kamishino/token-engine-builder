# Discovery and Routing

Load this when starting any prototype-workbench task, before choosing what to build.

## Discover actual evidence first

Inspect, in the consumer project: package manifest and scripts, renderer/framework and router, component directories, existing registry/story metadata, routes/pages, emitted token output and its compiler, and any existing workbench/shell. Record resolved paths and facts. Never ask for facts available in the repository, and never assume a stack, path, or catalogue from an example. Also load `references/output-structure.md` on every invocation and record its Context map before selecting output paths.

## Reference Site intake (before selecting or copying a starter)

If the user supplies a visual reference (local example, screenshot, or URL), open it at its actual desktop/mobile sizes, read the rendered output, and record the visual contract from `references/visual-reference.md` before selecting or copying any starter. A descriptive Markdown comparison is context, not a substitute for seeing the supplied example. Resolve `referenceRoot` (the static build root serving absolute assets) separately from `referenceEntry` (the entry path inside it); these are discovered context values, not hardcoded output folder names. Transfer workspace composition and legibility only; never redistribute the Reference Site's client assets or bake its local path into the portable output. An existing example inspected read-only stays read-only.

## Two routes

1. **Sandbox / example work:** use the packaged complete example, copied into a writable consumer sandbox. Its token inputs, components, and compiled outputs are sandbox-owned. Absence of the current app's token pipeline is not a blocker for viewing or exploring this example.
2. **Application integration:** reuse actual app components, emitted tokens, and compiler when requested. Token generation/audits remain owned by `design-tokens` or the existing compatible compiler. Installing toolchains, promoting sandbox source/tokens, and Git remain separate authorizations.

"Builder" means the agent iterates real sandbox source and the browser shows supported alternatives/states/compositions; there is no drag-and-drop editor or code-execution backend.

## Reuse before building

- If a suitable Storybook, workbench, registry, or shell already exists and renders real components, reuse it: keep its conventions, add only the missing Applied Prototype route and experiment records. Do not layer a second developer UI over Storybook's manager or add a competing explorer.
- If no suitable explorer exists, new construction defaults to vanilla HTML/CSS/JS with a pinned CDN-assisted shell (Basecoat + Lucide profile). Do not install Astro, React, Storybook, or any framework/package to build the workbench. The consumer's own toolchain for the Applied Prototype is unchanged.
- Reuse the consumer's existing token compiler as compiler of record. This skill never ships a second token compiler, OKLCH ramp math, or contrast audit. Accept a compatible emitted-token system from another owner without imposing this repository's engine.
- Reuse one existing registry/story metadata source; extend it rather than creating a disconnected documentation copy.

## Token prerequisites are conditional

- Sandbox/example route: current-app tokens are not a prerequisite. Sandbox tokens are sandbox-owned; missing app tokens do not block viewing or exploring the packaged example.
- Integration route: missing emitted tokens, palette, or contrast work is a blocker for that route: route to `design-tokens` when authorized. Do not invent a disconnected palette or hand-edit generated token CSS; token-input changes belong to their owner/compiler.
- Needed styling toolchain not installed: `setup-pre-tokens` is invoked by the human, not as a model-invoked dependency. Report the blocker and the human action needed.
- Missing components, assets, library, or routes: report as an explicit blocker with the missing artifact named. Never substitute CSS lookalikes, placeholder palettes, or a screenshot-only mock.
- A screenshot-only, small review, or single-page visual question does not automatically warrant building a new explorer. If existing routes/previews answer it, use them.

## When not to build a workbench

Skip or defer workbench construction when the request is a one-off visual check answerable from existing pages, when no real shared components or emitted tokens exist, or when the user only wants token inspection (the Token Visualizer's scope). State the reason and what evidence was used instead.
