# ARCHITECTURE.md — token-engine-builder

Deep design: module contracts, token discipline, and the three load-bearing build decisions. `AGENTS.md` states the rules; this file explains why.

## 1. System overview

The architecture decouples **cognitive agent reasoning** from **deterministic mathematics**:

Website work adds a structure seam in front of visual exploration: `kami-design-site-plan` confirms purpose, sitemap, required page types and journeys in `.kami-design/site-plan.md`; `kami-design-prototype` then runs a representative style trial and expands to the confirmed coverage as a navigable overview. Application token adoption remains a separate, explicitly authorized step.

Durable design artifacts have one owner each: the reviewed plan (with exactly one typed `json` block) owns structure; the experiment's `reference-analysis.md` owns style evidence and reactions; authored token JSON owns adopted values; the engine owns derived output. `.kami-design/workspace.md` indexes those paths, including the application's native token/compiler locations, without duplicating their facts. Handoffs are scoped files whose inputs carry revisions or before-values, so a fresh agent resumes without the prior chat. Structural approval, style acceptance and adoption authorization stay separate human decisions, and `kami-design-guide` only routes to the owning skill.

```mermaid
flowchart LR
    Purpose[Purpose and goals] --> Plan[kami-design-site-plan<br/>sitemap, page types, journeys]
    Plan --> Confirm{Structure confirmed?}
    Confirm -->|not yet| Plan
    Confirm -->|yes| Trial[kami-design-prototype<br/>representative style trial]
    Trial --> Review{Style accepted?}
    Review -->|no| Trial
    Review -->|yes| Coverage[All required pages<br/>navigable overview]
```

```mermaid
graph TB
    subgraph CognitiveLayer ["🧠 Cognitive Agent Layer (kami-design-tokens skill)"]
        direction TB
        Agent[👤 Autonomous AI Agent]
        Discovery[🔍 Context Discovery<br/>Maturity, Shadow DOM, Package Manager]
        PaletteDesign[🎨 Socratic Palette Design<br/>Brand Anchors, Kobayashi Clusters]
        Refactor[✂️ Codebase Refactoring<br/>#hex → var(--color-*), :host Piercing]

        Agent --> Discovery
        Discovery --> PaletteDesign
        PaletteDesign --> Refactor
    end

    subgraph CLIEngine ["⚙️ Deterministic CLI Engine (token-engine)"]
        direction TB
        CLI[🚀 token-engine CLI<br/>src/cli/index.ts → skills/kami-design-tokens/scripts/]
        SyncCmd[⚡ token-engine sync<br/>audit + compile, never regenerates]
        SubCmds[🛠️ Subcommands<br/>init | audit | build | extract | generate | scaffold | route | diagnose | figma]

        CLI --> SyncCmd
        CLI --> SubCmds
    end

    subgraph Pipeline ["🔄 Core Processing Pipeline"]
        direction TB
        Extract[📝 extract<br/>CSS/TS Mining + Baseline Scan]
        Math[📐 generate<br/>explicit fresh-tree bootstrap]
        Audit[🔐 audit<br/>WCAG 2.1 AA + APCA Dual Gate]
        Build[📦 build<br/>Style Dictionary v5 Programmatic Compiler]

        Extract -->|tokens.config.json| Math
        Math -->|tokens/ 3-tier tree| Audit
        Audit -->|passing stamp| Build
        Math -.->|fresh destination only, never via sync| TokensJSON
    end

    subgraph Artifacts ["💾 Emitted Artifacts & Targets"]
        direction TB
        TokensJSON[(💾 tokens/<br/>primitive, semantic, component)]
        TokensCSS[🌐 tokens.css<br/>:host & :root Custom Properties]
        TokensJS[📜 tokens.js + tokens.d.ts<br/>Typed ESM Dictionary & Themes Map]
        ThemeCSS[🎨 theme.css<br/>Tailwind v4 @theme Block]
        PackageJSON[📦 package.json<br/>@tokens Workspace Package]
    end

    subgraph Consumers ["🎯 Production Consumer Environments"]
        WebComp[🧩 Web Components<br/>Shadow DOM :host Scoping]
        CanvasApp[🎮 WebGL / Canvas Runtimes<br/>Typed JS Token Constants]
        TailwindApp[⚡ Tailwind v4 Frontends<br/>Utility Classes & Theme Variables]
    end

    CognitiveLayer -->|runs 1 command: npx token-engine sync| CLI
    SyncCmd --> Pipeline
    Build --> Artifacts

    TokensCSS --> WebComp
    TokensJS --> CanvasApp
    ThemeCSS --> TailwindApp

    classDef cognitive fill:#FFE66D,stroke:#F08C00,stroke-width:2px,color:#000
    classDef engine fill:#4ECDC4,stroke:#0B7285,stroke-width:2px,color:#000
    classDef pipeline fill:#A8DADC,stroke:#1864AB,stroke-width:2px,color:#000
    classDef artifacts fill:#95E1D3,stroke:#087F5B,stroke-width:2px,color:#000
    classDef consumers fill:#D4A5A5,stroke:#7D4E57,stroke-width:2px,color:#000

    class Agent,Discovery,PaletteDesign,Refactor cognitive
    class CLI,SyncCmd,SubCmds engine
    class Extract,Math,Audit,Build pipeline
    class TokensJSON,TokensCSS,TokensJS,ThemeCSS,PackageJSON artifacts
    class WebComp,CanvasApp,TailwindApp consumers
```

### Dual-Audit Pipeline Lifecycle

```mermaid
flowchart TD
    Start([🚀 Repository Styling / User Request]) --> Discover[🔍 Stage 0: Context Discovery<br/>Detect: Brownfield vs Greenfield, Shadow DOM, Package Manager]

    Discover --> Choice{Codebase has styling?}
    Choice -->|Brownfield: CSS/TS found| PreAudit[📝 Stage 1: As-Is Contrast Baseline Scan<br/>Pair raw CSS colors & evaluate WCAG + APCA]
    Choice -->|Greenfield: No styles| Interview[🎨 Stage 1: Socratic Brand Interview<br/>Establish anchor colors in tokens.config.json]

    PreAudit -->|Emits tokens.config.json & .pre-audit-baseline.json| MathGen[📐 Stage 2: Deterministic Token Math<br/>Calculate 11-step OKLCH ramps & 4px scales]
    Interview -->|Emits tokens.config.json| MathGen

    MathGen -->|Emits 3-tier tokens/ tree| AuditGate{🔐 Stage 3: Dual-Gate Contrast Audit<br/>WCAG ≥ 4.5:1 & APCA |Lc| ≥ 60}

    AuditGate -->|❌ FAIL| Remedy[🛠️ Compute Remedy Suggestion<br/>Suggest ramp step override in tokens.config.json]
    Remedy --> MathGen

    AuditGate -->|✅ PASS| Stamp[📜 Write Cryptographic Stamp<br/>.token-engine-audit.json + Delta Scorecard Table]

    Stamp --> Build[📦 Stage 4: Zero-Dep Compilation<br/>Compile tokens.css, tokens.js, tokens.d.ts, theme.css]
    Build --> Package[🎁 Stage 5: Workspace Packaging<br/>Scaffold @tokens package.json with ./css & . exports]
    Package --> Complete([✅ Production Ready Design System])

    classDef stage fill:#90EE90,stroke:#2b8a3e,stroke-width:2px,color:#000
    classDef decision fill:#FFD700,stroke:#d9480f,stroke-width:2px,color:#000
    classDef failure fill:#FFB6C1,stroke:#c92a2a,stroke-width:2px,color:#000
    classDef artifact fill:#87CEEB,stroke:#1864ab,stroke-width:2px,color:#000

    class Discover,PreAudit,Interview,MathGen,Build,Package stage
    class Choice,AuditGate decision
    class Remedy failure
    class Stamp,Complete artifact
```

Skill packages are colocated under `src/skills/<skill>/` (`SKILL.md`, `templates/`, `assets/`, `scripts/`) and published 1:1 into the committed `skills/<skill>/` tree by `scripts/build-all.mjs`. `src/skills/` is the only editable source; `skills/` is generated output committed for `npx skills add` (skills.sh) discovery and release packaging. The standalone CLI entry point (`src/cli/index.ts`) bundles into `skills/kami-design-tokens/scripts/token-engine.mjs` and is registered as `"bin": { "token-engine": "skills/kami-design-tokens/scripts/token-engine.mjs" }`.

In v2.0, the 7 legacy micro-skills (`ask-kami`, `token-extract`, `token-style`, `token-math`, `token-audit`, `token-build`, `improve-design-system`) were retired; all capabilities are consolidated into the unified `kami-design-tokens` skill and the `token-engine` CLI. `kami-design-token-setup` is an independent, scriptless setup skill that prepares target projects (pinned toolchain, Sass 7-1 + BEM, 3-tier token seeds) before `kami-design-tokens` runs. `kami-design-prototype` is a model-invoked consumer skill with a bundled `workbench.mjs` CLI: it owns sandbox/shell token authority (`tokens/<ns>/...tokens.json`, compiled via `compileCssDictionary` in `src/shared/compiler.ts` + `src/workbench/workbench-tokens.ts`), ships a prebuilt browser pair (`build/workbench.js` + `build/workbench.css`) that runs install-free, and rebuilds edited sources only with an explicitly available Vite 8 toolchain. Its session trials never adopt application tokens; adoption stays gated behind `kami-design-tokens`. The prior scriptless full implementation remains archived at `docs/archive/prototype-workbench/`.

## 2. Module contracts (`src/shared/`, `src/workbench/`)

| Module                      | Owns                                                                                                                    | Key exports                                                                                                                                                                                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `types.ts`                  | DTCG 3-tier types, `StyleSpec` (skill 1→2 contract), `AuditReport`, `BuildTokensOptions`                                | `DesignToken`, `TokenGroup`, `OklchColor`, `ColorRamp`, `StyleSpec`, `ContrastResult`, `RemedySuggestion`, `AuditReport`                                                                                                                                               |
| `colors.ts`                 | OKLCH engine on `colorjs.io/fn` partials; registers only `sRGB` + `OKLCH` (rest tree-shaken)                            | `parseToOklch`, `dtcgToOklch`, `formatOklch`, `oklchToHex`, `dtcgColorValue`, `checkContrast`, `buildRamp` (anchor lands exactly on step 500; chroma tapers 100%→10% by offset distance), `clampToSrgb`                                                                |
| `roles.ts`                  | Semantic role path constants and canonical audit contrast pairs matrix                                                  | `SEMANTIC_ROLE_PATHS`, `AUDIT_PAIRS`, `FEEDBACK_ROLES`, `feedbackBgPath`, `feedbackTextPath`, `paletteRoleExtensions`, `paletteRoleOf`                                                                                                                                 |
| `color-names.ts`            | Vendored 144-color naming dataset and nearest-color resolution                                                          | `nearestColorName`, `COLOR_NAMES`                                                                                                                                                                                                                                      |
| `scales.ts`                 | Modular type (`base × ratioⁿ`), 4px spacing, vertical rhythm baseline, radius                                           | `typographyScale`, `baselinePx`, `pairedLineHeights`, `rhythmScale`, `spacingScale` (comfortable 1.0 / compact 0.875), `radiusScale`                                                                                                                                   |
| `tokens.ts`                 | Deep token-tree loader: traversal, deep-merge, tier-tagged flatten, alias resolution                                    | `loadTokenTree`, `loadTokenSources`, `flattenTokens`, `findTokenFiles`, `expandSource`, `deepMerge`, `semanticDir`, `semanticThemeFile`, `semanticThemeFileName`, `semanticThemes`, `tokenSourcePatterns`, `TOKEN_TIER_DIRS`                                           |
| `guard.ts`                  | Anti-Tampering Guard: provenance manifests, safe dirs, verified audit stamp, spec binding                               | `checkTokensProvenance`, `writeTokensProvenance`, `checkCssProvenance`, `writeCssProvenance`, `checkAuditStamp`, `writeAuditStamp`, `removeAuditStamp`, `computeTreeHash`, `assertSafeOutDir`, `specInputHash`, `checkSpecBinding`, `decideWrite`, `publishCssOutputs` |
| `spec.ts`                   | StyleSpec contract parser, validator, and default normalizer                                                            | `loadStyleSpec`, `validateStyleSpec`, `normalizeStyleSpec`, `GENERATED_THEMES`                                                                                                                                                                                         |
| `token-plan.ts`             | Tier-1 primitive and semantic file planning from StyleSpec                                                              | `planTokenFiles`, `PlannedTokenFile`                                                                                                                                                                                                                                   |
| `theme-plan.ts`             | Semantic theme generation, role targeting tables, fail-closed durable overrides                                         | `planThemes`, `PlannedTheme`                                                                                                                                                                                                                                           |
| `audit-report.ts`           | Token contrast audit runner, per-theme evaluation, remedy suggestion generation, and delta scorecards                   | `evaluateAudit`, `computeDeltaScorecard`, `renderDeltaScorecardTable`, `floorTable`, `AuditFloors`, `AuditResult`, `PreAuditBaseline`                                                                                                                                  |
| `compiler.ts`               | SD v5 programmatic builder: custom transforms, multi-theme consolidated CSS, typed TS/JS dictionaries                   | `buildTokens`, `buildMultiThemeTokens`, `themeSelector`, `ResolvedDictionary`, `loadThemeTokens`, `guideFromSpec`, `verifyGeneratedFiles`, `ARTIFACT_NAMES`, `artifactNames`                                                                                           |
| `compiler.ts` (narrow seam) | In-memory DTCG→scoped CSS via `compileCssDictionary` (alias-preserving, unit-preserving, name-mapped, delta-filterable) | `compileCssDictionary`, `CompileCssDictionaryOptions`, `CompileCssDictionaryResult`                                                                                                                                                                                    |
| `visualizer.ts`             | Single-file interactive visualizer HTML inspection surface                                                              | `renderVisualizerHtml`, `buildVisualizerModel`, `VisualizerModel`                                                                                                                                                                                                      |
| `ui-profiles.ts`            | UI-library profile builder (shadcn, bootstrap, primevue, antd, mui, chakra, radix, fluent)                              | `buildUiProfile`, `profileFileName`, `UI_PROFILE_IDS`, `UiProfileId`                                                                                                                                                                                                   |
| `profile-registry.ts`       | Canonical UI-library profile identifiers and artifact destination mappings                                              | `profileFileName`, `UI_PROFILE_IDS`, `UiProfileId`                                                                                                                                                                                                                     |
| `figma.ts`                  | Bidirectional bridge between DTCG tokens and Figma Variables REST API format                                            | `dtcgTokensToFigma`, `figmaVariablesToDtcg`, `toFigmaFile`, `fromFigmaFile`, `runFigma`                                                                                                                                                                                |
| `exit-codes.ts`             | Standard exit code taxonomy across CLI and subcommands (OK=0, USAGE=2, REFUSAL=3, AUDIT=4, VALIDATION=5)                | `EXIT`, `ExitCode`                                                                                                                                                                                                                                                     |
| `generate.ts`               | Core 3-tier DTCG token generator from StyleSpec with override and provenance handling                                   | `generateTokens`, `runGenerate`, `GenerateTokensOptions`, `GenerateTokensResult`                                                                                                                                                                                       |
| `audit.ts`                  | Core contrast & accessibility gatekeeper with cache and non-destructive stamp management                                | `auditTokens`, `runAudit`, `AuditTokensOptions`, `AuditTokensResult`                                                                                                                                                                                                   |
| `build.ts`                  | Core multi-theme and UI profile CSS/TS compiler with Style Dictionary v5 programmatic engine                            | `compileTokens`, `runBuild`, `CompileTokensOptions`, `CompileTokensResult`                                                                                                                                                                                             |
| `extract.ts`                | Core color/token extraction from local files, HTML, and rendered URLs with pre-audit baseline                           | `extractSpec`, `runExtract`, `ExtractSpecOptions`, `ExtractSpecResult`                                                                                                                                                                                                 |
| `route.ts`                  | Core codebase state detection, routing recommendations, and companion tool scaffolding                                  | `routeProject`, `runRoute`, `RouteProjectOptions`, `RouteProjectResult`                                                                                                                                                                                                |
| `cli-flags.ts`              | Declarative CLI flag specifications and `--help` usage formatter                                                        | `usageText`, `COMMANDS`, `COMMAND_KEYS`, `FlagSpec`, `CommandSpec`, `CommandKey`                                                                                                                                                                                       |
| `paths.ts`                  | Portable skill paths (`import.meta.url`) vs cwd-relative user paths, fallback template resolution                       | `scriptDir`, `skillRoot`, `templatePath`, `getArg`, `hasFlag`, `fromCwd`, `isMainModule`, `resolveSkillPathPlaceholders`                                                                                                                                               |
| `system-state.ts`           | System inspection and path resolution for spec, tokens, audit stamp, and codebase context                               | `inspectSystem`, `detectCodebaseContext`, `resolveSystemPaths`, `SystemPaths`, `SystemState`, `CodebaseContext`, `SpecState`                                                                                                                                           |
| `diagnose.ts`               | Comprehensive design system diagnosis, findings classification, and context-tailored actions                            | `diagnoseDesignSystem`, `Finding`, `NextAction`, `Diagnosis`                                                                                                                                                                                                           |
| `cli/index.ts`              | Unified `token-engine` CLI entry point: single-pass sync, init, audit, build, and scaffold                              | `runCli`, `runSync`, `usage`                                                                                                                                                                                                                                           |

### Prototype runtime (`src/workbench/`)

These modules are owned by `kami-design-prototype` and are not part of the shared engine. Only that skill's freshness depends on them; `src/shared/` stays the seam every skill imports.

| Module                  | Owns                                                                                                        | Key exports                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `workbench-tokens.ts`   | Workbench sandbox/shell token authority: source loading, tier validation, CSS/name metadata compilation     | `loadWorkbenchTokenSources`, `buildWorkbenchTokenCss`, `WorkbenchTokenMetadata`                      |
| `workbench-colors.ts`   | Browser-safe workbench color SDK (ramps, contrast, inspection) shared by templates and the trial calculator | `inspectColor`, `formatColor`, `formatRampLabel`, `contrastStatus`, `isInSrgb`, `calculateOklchRamp` |
| `workbench-build.ts`    | Workbench workspace builder: token compile + programmatic Vite pair build, owned atomic publish, exit codes | `buildWorkbench`, `resolveViteToolchain`, `WorkbenchBuildError`                                      |
| `workbench-scaffold.ts` | Workspace scaffolding, example selection and safe copy/rename into place                                    | `scaffoldWorkbench`, `WorkbenchScaffoldError`                                                        |
| `workbench-grid.ts`     | Grid geometry math (overall width = N columns + gutters)                                                    | `calculateGrid`, `GridGeometry`                                                                      |

## 3. Token tiers and alias discipline

```mermaid
graph LR
    subgraph Tier1 ["Tier 1: primitive/ (Raw Values Only)"]
        direction TB
        Ramps["🎨 OKLCH Ramps<br/>color.cerulean.50..950<br/>color.neutral.50..950"]
        Dims["📏 Spatial Primitives<br/>spacing.4: 1rem<br/>radius.md: 8px"]
        Type["🔤 Typography Primitives<br/>font-size.base: 1rem<br/>font-family.sans: Inter"]
    end

    subgraph Tier2 ["Tier 2: semantic/ (Shared Baseline + Sparse themes/<name>/ Overlays)"]
        direction TB
        SemText["📝 Text Roles<br/>text.primary → {color.neutral.950}<br/>text.muted → {color.neutral.600}"]
        SemBg["🖼️ Surface Roles<br/>bg.canvas → {color.neutral.50}<br/>bg.surface → {color.neutral.100}"]
        SemAction["⚡ Action Roles<br/>action.primary → {color.cerulean.500}<br/>action.hover → {color.cerulean.600}"]
    end

    subgraph Tier3 ["Tier 3: component/ (Component Aliases)"]
        direction TB
        Btn["🔘 Button Bindings<br/>button.bg → {semantic.color.action.primary}<br/>button.text → {semantic.color.action.primary-text}<br/>button.radius → {semantic.radius.control}"]
        Card["🃏 Card Bindings<br/>card.bg → {semantic.color.bg.surface}<br/>card.border → {semantic.color.border.default}"]
        Input["⌨️ Input Bindings<br/>input.bg → {semantic.color.bg.canvas}<br/>input.focus → {semantic.color.border.focus}"]
    end

    subgraph Gate ["🔐 token-engine audit Gatekeeper"]
        Enforce["Rules Enforced:<br/>1. Primitive values raw; semantic → primitive; component → semantic<br/>2. All aliases resolve (cycle depth ≤ 16)<br/>3. 42 role pairs pass WCAG ≥ 4.5:1 & APCA ≥ 60<br/>4. Stamp covers every audited theme"]
    end

    Ramps --> SemText
    Ramps --> SemBg
    Ramps --> SemAction
    Dims --> Btn
    Dims --> Card
    Dims --> Input
    SemAction --> Btn
    SemBg --> Card
    SemBg --> Input

    Tier2 -.-> Enforce
    Tier3 -.-> Enforce

    classDef tier1 fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#000
    classDef tier2 fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#000
    classDef tier3 fill:#FFF3E0,stroke:#E65100,stroke-width:2px,color:#000
    classDef gate fill:#FCE4EC,stroke:#C2185B,stroke-width:2px,color:#000

    class Ramps,Dims,Type tier1
    class SemText,SemBg,SemAction tier2
    class Btn,Card,Input tier3
    class Enforce gate
```

- `primitive/` — only raw values: structured OKLCH colors, px dimensions, font stacks/weights, raw grid gutters.
- `semantic/` — the shared light/default baseline in category files (`color`, `spacing` for `layout.*`, `radius`, `typography`), alias-only.
- `component/` — 9 component files, alias-only to semantic roles (including radius and font-size roles).
- `themes/<name>/` — sparse alias patches of existing baseline paths; unchanged tokens inherit the baseline. Matching category filenames aid review, not override identity.
- `token-engine audit` checks the canonical contrast matrix, dependency direction (primitive raw; semantic → primitive; component → semantic), alias resolution (cycle depth ≤16), and records the audited theme names in the stamp. `build` requires coverage for the themes it emits. `--min-ratio` default 4.5; a negative probe such as `--min-ratio 21` exits 4 (`EXIT.AUDIT`).

## 4. Build pipeline — six decisions that each fixed a real failure

1. **One Vite pass per skill** (`scripts/build-all.mjs`, `scripts/build-engine.mjs`, `SKILL_ENTRY`, Rolldown `codeSplitting: false`). A single multi-entry build emits shared `_chunks/`, so a copied skill folder breaks. Per-skill passes inline shared code into each skill's standalone `.mjs`, staged into a temp dir and atomically published to `skills/`. Entry discovery, filtering, and freshness-cache verification are consolidated in `scripts/build-engine.mjs`. Full rationale: `ARCHITECTURE.md` §4 (Vite / Rolldown engine).
2. **SSR/Node build on Vite 8 / Rolldown** (`node` export condition scoped via `ssr.resolve` + `environments.ssr.resolve`, `ssr: { target: 'node', noExternal: true }`, all Node builtins external, Oxc minify, `#!/usr/bin/env node` banner). Default client conditions resolve SD's `./fs` export to the browser memfs shim — outputs go to memory and zero files land on disk. Two Rolldown-specific guards: `treeshake.moduleSideEffects` is a predicate that keeps side effects only for SD's `fs-node.js` (its top-level `setFs()` call swaps memfs → node:fs; a blanket `false` drops it and silently restores memfs), and `prettier` is external (SD lazy-imports it only inside JS/TS output formats this engine never emits; Rolldown's inlining otherwise embeds ~450 kB of dead parser). Rolldown also retains colorjs.io's full color-space registry (+~65 kB per skill vs Vite 7) — accepted, documented here.
3. **In-process token merge, inline `tokens`** (`loadTokenSources`/`expandSource` in `tokens.ts`). SD's bundled glob loader (`@bundled-es-modules/glob`) does not survive re-bundling into a standalone `.mjs`; build globs are cwd-relative with forward slashes, expanded here instead. `build.mjs` fails closed when an expected output file is missing.
4. **Anti-Tampering Guard** (`src/shared/guard.ts`). Generated outputs carry provenance manifests (`.token-engine-tokens-manifest.json` in token trees, `.token-engine-css-manifest.json` in CSS out dirs) with per-file SHA-256 hashes and the input hash. `generate` refuses any non-empty destination, so it can never rewrite a reviewed tree; `build` refuses to overwrite changed or missing manifest files unless `--force` (extra user files never block); `audit` reports provenance drift without failing on authored edits; output dirs equal to/ancestral to cwd or the home dir are refused. Full findings: `docs/security/architecture-audit.md`.
5. **Unified zero-dependency CLI bundling** (`src/cli/index.ts` → `skills/kami-design-tokens/scripts/token-engine.mjs`). A dedicated Vite SSR pass inlines all shared modules, Style Dictionary v5, and color science into a single executable binary (`chmod 0o755`). Packaged as `"bin": { "token-engine": "skills/kami-design-tokens/scripts/token-engine.mjs" }` for checkout usage; installed skills bundle the binary at `<skill-root>/scripts/token-engine.mjs` for standalone agent execution with zero npm dependencies. Bundled templates are synced from `src/shared/templates` into each package at publish time.
6. **skills.sh zero-build discovery** (`scripts/build-engine.mjs`). Coding agent package managers like `npx skills add` (skills.sh) clone git repositories and copy skill folders without invoking any build steps. Because `kami-design-tokens` requires its bundled CLI binary (`scripts/token-engine.mjs`) and shared templates, copying raw `src/skills/` produces a non-functional installation. `npm run build` publishes each built package directly into `skills/<skill>/`, while CI diff-gates verify zero drift.
7. **Workbench browser pair and single CLI.** `kami-design-prototype/scripts/workbench.ts` exposes `scaffold --root <ws> [--example sample-library|booking|electronics-store]`, `build --root <ws> [--site-plan <plan.md>] [--toolchain <dir>]` and `grid` (one CLI; no separate grid/color-tools executables). Workspaces keep authored inputs under `src/` and serve generated output from `public/` (HTML + `build/workbench.js` + `build/workbench.css` + ownership marker). Sandbox and shell DTCG sources compile through the narrow `compileCssDictionary` seam (`src/shared/compiler.ts`) and `src/workbench/workbench-tokens.ts`; the browser `src/workbench/workbench-colors.ts` SDK is inlined into the final pair and also published internally as editable scaffold input at `assets/scaffold/components/color-tools.mjs` (ES2022, no Node shebang). `scripts/build-all.mjs` builds the staged scaffold to its `public/` tree with `--toolchain=<repoRoot>`, publishes that as `assets/templates/` before publish/stamp; browser/preview/scaffold/grid/help run with Node alone.

## 5. Verified behavior (tests, packaged smoke, evaluations)

Verification layers:

1. **Automated unit test suite** (`npm test`, `test/**/*.test.mjs` via Node.js built-in `node:test` runner with zero external dependencies). Covers pure engine contracts: OKLCH gamut clamping and ramp anchor landing at step 500 (`test/colors.test.mjs`), modular type scale and rhythm grid baseline snapping (`test/scales.test.mjs`), token tree deep-merge, tier flattening, and alias cycle detection (`test/tokens.test.mjs`), StyleSpec validation, normalization, and catalog-name warnings (`test/spec.test.mjs`), tamper detection, spec binding, and audit stamp lifecycle (`test/guard.test.mjs`), audit contrast pairs and remedy step suggestions (`test/audit.test.mjs`), override path fail-closed validation (`test/theme-plan.test.mjs`), UI profile mappings (`test/ui-profiles.test.mjs`), and CLI command routing (`test/cli.test.mjs`).
2. **Portable smoke and gold-standard regression** (`npm run lint:css` via `scripts/sample-css.mjs`). Portable proof: `skills/*` run across generate, audit, and 10 build profiles (including CSS variable syntax, Tailwind v4 `@theme`, and UI profiles). Sample emitted CSS passes stylelint and 12-file gold-diff.
3. **Scripted CLI integration smoke** (`scripts/smoke-design-tokens.mjs`). Executes the packaged CLI directly across six fixture phases: codebase context discovery, pre-audit baseline generation, single-pass sync, artifact emission, kami-design-token-setup seam handoff, and preview generation. This proves deterministic CLI and packaging behavior; preview file creation does not prove browser rendering, human acceptance, or agent guidance-following.
4. **Agent evaluation cases** (`evals/`). Behavioral acceptance scenarios run by an agent against the published package (for example `evals/reference-image/SCENARIO.md`) and graded against written criteria, then reported with observed evidence and unverified surfaces. These are manual, evidence-producing runs: no runner executes them in CI, and a `RESULTS*.md` file describes only the run it records. See `evals/README.md`.
