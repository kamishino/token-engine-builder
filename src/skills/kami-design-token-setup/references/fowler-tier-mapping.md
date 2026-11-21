# Martin Fowler 3-Tier Model Mapping

Read when the human asks how the token tiers map to Fowler's model.

Conceptual alignment and deliberate invariants between Martin Fowler's architecture and repository DTCG canon.

---

## 1. Architectural Source

Source: Andreas Kutschmann, [Design Token-Based UI Architecture](https://martinfowler.com/articles/design-token-based-ui-architecture.html) (Martin Fowler Architecture Guides, 12 Dec 2024).

Kutschmann structures design tokens into three conceptual tiers:

1. **Option Tokens**: Defines _what_ choices exist (palette, scales, fonts).
2. **Decision Tokens**: Defines _how_ choices apply in context (roles, themes, polarity).
3. **Component Tokens**: Defines _where_ choices apply in UI widgets (buttons, cards, inputs).

---

## 2. Layer-to-Directory Mapping

| Fowler / Kutschmann Tier | Repository DTCG Directory | Content & Syntax | Purpose |
| :-- | :-- | :-- | :-- |
| **Option Tokens** | **`tokens/primitive/`** | Raw math only: `oklch()`, `px`, font families. Zero `{alias}` references. | Palette ramps, spacing, typography scales, corner radii. |
| **Decision Tokens** | **`tokens/semantic/`** | Intent aliases: `{color.primary.600}`. Zero raw oklch literals. Category files (`color`, `spacing`, `radius`, `typography`); appearance overrides live under `tokens/themes/<name>/semantic/`. | Background, text, action, border roles with sparse dark-mode overrides. |
| **Component Tokens** | **`tokens/component/`** | Component slot aliases: `{semantic.color.action.primary}`. Zero direct primitive references: radius and font-size use semantic roles too. | Scoped tokens for buttons, inputs, cards, dialogs. |

---

## 3. Deliberate Divergences

While embracing Fowler's 3-tier decoupling mental model, this repository enforces strict operational constraints:

### A. Physical Decoupling vs. Logical Layers

- **Fowler**: Treats tiers as logical layers where "there is no physical separation implied."
- **Repository Canon**: Mandates **strict physical directory separation** (`tokens/primitive/`, `tokens/semantic/`, `tokens/component/`). Directory-derived tiers let the engine audit dependency direction, keep theme overlays sparse, and enforce the deletion test without path-prefix guessing.

### B. Snowflake Bypassing Strictly Forbidden

- **Fowler**: Permits "snowflake" shortcuts where component tokens directly reference option tokens when a decision has not yet been formalized.
- **Repository Canon**: **Strictly forbids snowflake bypassing.** A component token referencing a primitive directly fails the engine's tier audit. Every visual decision must formalize a semantic role first.

### C. Sparse Theme Overlays Over a Shared Baseline

- **Fowler**: Allows decision layers to be sparse across themes.
- **Repository Canon**: The shared semantic/component files are the light baseline; `themes/<name>/` holds only changed aliases of existing paths. Unknown override paths and tier changes are rejected, so inherited defaults guarantee structural parity without duplicating full maps.

### Precedence Rule

If Fowler's essay and repository documentation differ, **Repository Canon Wins** because repository tooling and contrast audits enforce it.
