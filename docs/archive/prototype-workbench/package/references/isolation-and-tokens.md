# Isolation and Tokens

Load this when structuring documents, imports, or shell/preview/postMessage communication.

## Three styling-ownership zones

| Zone | May import | Must not import |
|---|---|---|
| Workbench shell (developer chrome) | Shell UI library (e.g. pinned Basecoat CSS/JS, Lucide), shell layout CSS, workbench metadata/scripts | Project token CSS, prototype CSS, brand fonts, project global resets |
| Specimen preview | Real component implementation, component/prototype CSS, emitted project tokens, representative content | Shell UI library, workbench navigation CSS, developer controls |
| Applied Prototype | Real components, representative pages/flows, emitted project tokens, prototype styles | Workbench navigation, comparison controls, inspector styles |

Rules:

- Render specimens in separate preview documents (e.g. iframes) so shell and project global CSS never share one cascade. Foundations/token swatches that depend on project tokens render in an isolated document or receive token values as data — never load brand CSS globally just to draw a swatch.
- The shell uses the library's documented cascade; write only workspace layout CSS plus neutral shell layout/type roles (scoped heading hierarchy and 4px-derived rhythm — see workbench-and-prototype.md). No extra framework reset, Tailwind Play CDN, icon font, or second theme. Keep checkbox/range glyph geometry separate from ≥44px hit areas (enlarge labels/rows, not glyphs). Neutral shell roles never carry project identity: library chrome/focus treatment and project tokens/fonts/brand ownership stay unchanged, and no project palette or second focus ring is introduced in the shell.
- Verify isolation from each document's actual resource list, not package names: a consumer may independently use a shell library for its own UI, so do not impose a blanket package ban.
- Shared components must not depend on workbench-only context, props, scripts, or storage.
- Every surface keeps an explicit failure state for missing components, assets, tokens, or libraries. Missing resources are never silently replaced with plausible defaults.

## Token consumption interface

Consume the project's emitted tokens via its existing compiler of record. Never hand-edit generated token CSS; token-input changes go back to `design-tokens` and its compiler. Never duplicate OKLCH ramp math, contrast audits, or token compilation in this skill. Missing token/palette/contrast prerequisites route to `design-tokens` (see discovery-and-routing.md).

## Messaging and identity tests

- Isolation is not a security sandbox. If shell and preview communicate via postMessage, validate exact expected origin, expected window source, and payload shape against an allowlist of supported controls before applying any effect. Never send to `*` or accept opaque `null` origins. See workbench-and-prototype.md for the postMessage envelope.
- Identity-change test: changing project identity/tokens must restyle specimens and the Applied Prototype but leave the shell unchanged; changing shell styling must not alter the Applied Prototype. Do not couple shell and preview identity through shared localStorage theme state.
