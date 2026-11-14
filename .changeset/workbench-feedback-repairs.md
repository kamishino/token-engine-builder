---
'token-engine-builder': patch
---

Fix Unavailable palette readouts: the workbench CSS build now targets `esnext` so emitted token declarations stay in the sRGB/OKLCH syntax the partial color SDK parses (previously a winning `lab()` override broke every ramp/overview/contrast readout), and the inspector formats/contrasts from the canonical token-model value instead of the browser's `lab()` computed serialization (swatches and validity checks still use computed values). Both native Typography/Color trial panels get full shell-owned styling (field grids, control chrome, action hierarchy, swatch sizing, status/error text) that no longer depends on the Basecoat CDN. Catalog/sidebar headings default to English with specimen/Preview content language labeled independently. The src→public source/snapshot distinction is documented in workspace-and-preview.
