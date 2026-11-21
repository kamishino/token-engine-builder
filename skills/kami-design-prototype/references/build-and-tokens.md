# Build and Tokens

Read when creating, reusing or rebuilding a workspace, authoring sandbox tokens, or reviewing one.

Central authoring and build contract for kami-design-prototype. Token and build rules live here once; other references point at this file instead of restating them.

## Authored token sources (DTCG is the only token authority)

- Canonical sources are `src/tokens/sandbox/{primitive,semantic,component}.tokens.json` and `src/tokens/shell/{primitive,semantic,component}.tokens.json`, plus responsive deltas `src/tokens/*/overrides/mobile.tokens.json`. Each tier file contains its named tier as the top-level group; paths inside a namespace are dot paths in the tier/domain/role shape, such as a primitive ramp step, a semantic role alias, or a component field style.
- Tier discipline: primitive `$value`s are raw; semantic/component `$value`s are aliases (`{path}`) resolving within the same namespace. Sandbox→shell references are rejected. Token `$type`s agree along alias chains.
- Types: colors are DTCG color objects; px/rem are dimension objects preserving units; `fontFamily` values are arrays of family strings; `fontWeight`, `number` and `duration` use their typed forms. CSS values outside the dimension grammar (for example `62ch`) are `string` primitive tokens — never invent a unit or silently normalize them.
- CSS names are derived: `--<namespace>-<path with kebab segments>`. Exceptional platform names are recorded per token in `$extensions["org.token-engine.workbench"].cssName` (full `--...` name), for example `--shell-bg` and the external `--sidebar-*` aliases. Duplicate or colliding CSS names refuse compilation.
- Responsive deltas are valid DTCG partial trees merged only for resolution; only overridden leaves emit inside media blocks. The sandbox delta applies at `(width <= 767px)`; the shell delta at `(width < 768px)`. Empty overrides are valid; missing required sources or unresolved/cyclic aliases refuse the build.
- There is no authored token CSS: never add `styles/tokens.css`, `styles/workbench-tokens.css`, or a CSSOM token parser. Build-generated metadata replaces any linked-stylesheet reading.

## Compiled views and the served pair

- Style Dictionary compiles the DTCG sources into scoped CSS (sandbox for `.sandbox`, shell for `html[data-workbench-view="catalog"]`) and into browser metadata (`virtual:workbench-tokens` / `virtual:workbench-tokens.css`). The inspector, trials and revision briefs read that model — never a stylesheet.
- Both HTML documents load exactly one authored pair: `build/workbench.js` and `build/workbench.css`. Basecoat 1.1.0 and the shared Kami presentation are bundled into that pair from the pinned local `src/ui/` snapshot, so the workspace needs no UI CDN at runtime; only the kept font CDN remains external and degrades to system fonts. Editable component/style/DTCG sources live under `src/`; they are build inputs, not separately loaded production files, and they never ship into `public/`. Generated bundles are not hand-edit targets.
- Non-token styles aggregate in `styles/main.css` in cascade order; shell rules in `styles/workbench.css` are scoped under `@scope (html[data-workbench-view="catalog"])` so Preview never inherits catalog chrome. `components/main.js` is the single browser entry; it mounts exactly the declared `data-workbench-view` surface.

## Rebuild

- Serve the ready-to-serve pair without any install. Rebuilding edited sources requires an available Vite 8 toolchain — the consumer project or an explicitly selected checkout (`--toolchain`). A managed workspace (`src/project/` present) also needs TypeScript 5+ beside that toolchain, because the build type-checks `src/project/` against the copied `src/tsconfig.json` before publishing; TypeScript diagnostics fail the build and leave the previous pair intact, and a missing compiler is a prerequisite error. Never attempt an automatic install, and never fall back from an explicit invalid path. Legacy workspaces without `src/project/` keep their Vite-only build.
- Viewing, serving and exporting need no toolchain; only rebuilding authored sources does.
- Public rebuild:

  ```text
  node <skill-root>/scripts/workbench.mjs build --root <workspace> [--toolchain <dir>]
  ```

  Resolve `<skill-root>` from the loaded SKILL.md path and substitute it manually; never run a command containing literal `<` or `>` placeholders.

- A failed build leaves the previous served pair intact. Source edits are not visible until an explicit rebuild succeeds.
- The build contract itself (edit `src/`, serve `public/`, snapshot semantics) is detailed once in [workspace-and-preview.md](workspace-and-preview.md); this reference only adds token authority and toolchain rules.
- Grid geometry (no toolchain needed) — run it with the grid you selected, substituting the measured width, column count and gutter:

  ```text
  node <skill-root>/scripts/workbench.mjs grid --width <W> --columns <N> --gutter <G>
  ```

  The illustrative values in the examples below are not a default: `1080/3/24` is a three-column example, `1140/12/24` the page-grid example, `960/8/16` a custom example.

  Help (`--help`) and grid run with Node alone.

## Trials and persistence

Trial Apply is session-only and writes canonical DTCG patches (`{path, $type, $value}` in the sandbox namespace); Reset restores recorded inline values and priorities exactly. Persisting means editing the authored sandbox DTCG source from the revision brief and rebuilding; the brief contract, its before-value conflict rule and the handler for regenerating a ramp family all live in [trials-and-feedback.md](trials-and-feedback.md). A compilation pass or a trial is not design approval, accessibility approval, or application-token adoption. Adopt application tokens only through an explicit kami-design-tokens route with its audit gates.
