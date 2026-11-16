> **Reference example only.** Paths and architecture below are illustrative defaults, not a template to copy into a project. Do not overwrite a project README automatically; use the actual token root, output directory, styles root, commands and selected architecture from the setup handoff.

# Design Tokens & Styling Architecture

This project uses a category-based W3C Design Tokens Community Group (DTCG) tree with three strict abstraction tiers, sparse appearance overlays, and Sass 7-1 (or the chosen CSS architecture).

---

## 1. Token layout

```text
tokens/
  primitive/      # raw values only
  semantic/       # aliases to primitives; light/default baseline
  component/      # aliases to semantic tokens
  themes/
    dark/semantic/color.tokens.json
    high-contrast/semantic/color.tokens.json
```

1. **`tokens/primitive/`**: literal values only (`oklch()` objects, `px` dimensions, font names). Primitive values never alias.
2. **`tokens/semantic/`**: purpose-named aliases to primitives (`semantic.color.bg.canvas`, `layout.inset.md`), plus semantic radius/type-size roles. This baseline is the light/default appearance.
3. **`tokens/component/`**: component-property aliases to semantic tokens (`button.bg`, `button.radius`). No direct primitive aliases.
4. **`tokens/themes/<name>/`**: sparse alias overrides over the shared baseline. A theme contains only the values that differ; unchanged tokens inherit the baseline. Category filenames aid review; token identity and the selected theme determine the override.

The authored JSON is the source of truth. `tokens.config.json` is an optional bootstrap proposal for starting a new system, not a live override.

---

## 2. Project-local engine

Auditing and compilation run through one versioned copy of the bundled engine:

```text
.kami-design/tools/token-engine/
  scripts/token-engine.mjs
  templates/tokens/
  templates/visualizer/
  templates/diagnostic-report/
  templates/kami-ui/
  assets/tokens.config.example.json
```

The extra template trees are runtime inputs for the copied engine's optional visualizer and diagnostic report; they are not additional token sources.

`tokens:build` runs `sync`, which audits the authored tree and compiles it. It never extracts or regenerates token sources:

```bash
node .kami-design/tools/token-engine/scripts/token-engine.mjs sync \
  --root . --tokens tokens --out build --theme all --force
```

`--force` refreshes derived outputs only. Commit the engine resources and authored tokens; ignore the build directory.

---

## 3. Generated outputs — do not edit

`tokens:build` writes:

- `build/tokens.css`: CSS custom properties for every appearance, with scoped overrides.
- `build/tokens.scss`: Sass variables — semantic/component roles forward `var(--…)`, primitive spacing/type/radius keep their authored units.
- `build/theme.css`: Tailwind v4 `@theme` block.
- `build/tokens.js`, `build/tokens.d.ts`: typed token exports.
- `build/components.md`, `build/DESIGN.md`: derived documentation.

Edit `tokens/**` and rebuild. Never hand-edit generated files.

---

## 4. Scripts & commands

_(npm shown; substitute `pnpm` / `yarn` / `bun`)_

- **Build tokens**: `npm run tokens:build`
- **Read-only audit**: `node .kami-design/tools/token-engine/scripts/token-engine.mjs audit --tokens tokens --theme all --dry-run`
- **Lint styles**: `npm run lint:styles`
- **Format code**: `npm run format` / `npm run format:check`

---

## 5. Runtime theming & app entry

Import the consolidated stylesheet once, relative to the application entry:

```ts
import '../build/tokens.css';
import './styles/main.scss';
```

Do not import `build/tokens.<theme>.css` files: those are `:root` dumps that bypass theme selection. The consolidated stylesheet carries the scoped overrides.

Switch appearance programmatically:

```ts
document.documentElement.dataset.theme = 'dark'; // or 'light' / a custom theme name
```

---

## 6. Next step

Seed values are placeholders. Run the `kami-design-tokens` skill to author brand decisions, contrast-safe ramps and component slots in `tokens/**`, with your review before changes are applied.

```bash
/kami-design-tokens
```
