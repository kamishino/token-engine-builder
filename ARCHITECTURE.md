# ARCHITECTURE.md — token-engine-builder

Deep design: module contracts, token discipline, and the build pipeline. `AGENTS.md` states the rules; this file explains why.

## 1. System overview

The architecture decouples **cognitive agent reasoning** from **deterministic mathematics**:

Website work adds a structure seam in front of visual exploration: `kami-design-site-plan` confirms purpose, sitemap, required page types and journeys in `.kami-design/site-plan.md` (proposed before confirmation, canonical after); `kami-design-prototype` then runs a representative style trial and expands to the confirmed coverage as a navigable overview. For discussion, the planner scaffolds a tokenized review workspace under `.kami-design/plans/<name>/review/` — authored style shells, DTCG token trees, common page-type patterns and per-type schematics under `src/`, disposable rendered output under `public/`, immutable snapshots under `.kami-design/reviews/<name>/<revision>/` — all linked from the hub index. Region layouts, style shells and review tokens are planning presentation, not a second structural authority and not application styling. Application token adoption remains a separate, explicitly authorized step.

Durable design artifacts have one owner each: the reviewed plan (with exactly one typed `json` block) owns structure; the experiment's `reference-analysis.md` owns style evidence and reactions; authored token JSON owns adopted values; the engine owns derived output. `.kami-design/workspace.md` indexes those paths, including the application's native token/compiler locations, without duplicating their facts. Handoffs are scoped files whose inputs carry revisions or before-values, so a fresh agent resumes without the prior chat. Structural approval, style acceptance and adoption authorization stay separate human decisions, and `kami-design-guide` only routes to the owning skill.

Interface code follows the same split. One authored **Kami presentation** (`src/shared/templates/kami-ui/`: native templates, shared CSS, a binding factory, and pinned Basecoat 1.1.0 vendor bytes) supplies consistent component anatomy and generic widget mechanics to every surface that runs it. Each skill keeps its own **skill logic** (planner save/export, prototype trials and routing, token-model derivation). Consumer work after a confirmed direction is **consumer design**: project-owned markup, compositions and DTCG values that reuse the presentation's behavior contracts without editing tool chrome. Pinned vendor resources ship inside the packages, so a ready foundation and the planning review's self-contained export need no UI CDN.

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
    Human([👤 Human design owner])
    Skills["Kami Design skills<br/>inspect · propose · review · verify"]
    Workspace[".kami-design/workspace.md<br/>canonical paths"]
    Handoff["Scoped handoffs<br/>request · evidence · before-values"]
    Authored["Authored DTCG JSON<br/>tokens/"]
    Recipe["tokens.config.json<br/>optional bootstrap input"]
    Engine["Project-local engine<br/>.kami-design/tools/token-engine/scripts/token-engine.mjs"]
    Sync["sync<br/>audit existing tree + compile"]
    Other["Separate commands<br/>extract · diagnose · init/bootstrap · build · scaffold"]
    Stamp["Audit stamp<br/>tree hash + covered appearances"]
    Derived["Derived outputs<br/>CSS · Sass bridge · JS/types · theme · docs"]
    Consumers["Application and design consumers"]

    Human <--> Skills
    Skills <--> Workspace
    Skills <--> Handoff
    Skills --> Engine
    Engine --> Sync
    Authored --> Sync
    Sync --> Stamp
    Sync --> Derived
    Engine --> Other
    Recipe -.->|reviewed bootstrap input| Other
    Other -.->|new empty destination only| Authored
    Derived --> Consumers

    classDef human fill:#FFE66D,stroke:#F08C00,stroke-width:2px,color:#000
    classDef skill fill:#4ECDC4,stroke:#0B7285,stroke-width:2px,color:#000
    classDef source fill:#A8DADC,stroke:#1864AB,stroke-width:2px,color:#000
    classDef engine fill:#95E1D3,stroke:#087F5B,stroke-width:2px,color:#000
    classDef output fill:#D4A5A5,stroke:#7D4E57,stroke-width:2px,color:#000

    class Human human
    class Skills,Workspace,Handoff skill
    class Authored,Recipe source
    class Engine,Sync,Other engine
    class Stamp,Derived,Consumers output
```

### Dual-Audit Pipeline Lifecycle

```mermaid
flowchart TD
    Existing([Existing authored token tree]) --> Audit["Read-only audit<br/>measure authored tree"]
    Audit --> Mode{Requested mode?}
    Mode -->|Review only| Findings([Findings only<br/>no stamp or write])
    Mode -->|Change review| Need{Changes needed?}
    Need -->|No| FullAudit["Full audit<br/>requested verification"]
    Need -->|Yes| Proposal["Scoped proposal<br/>paths · aliases · unresolved choices"]
    Proposal --> Review{Human reviews mapping?}
    Review -->|changes requested| Proposal
    Review -->|approved| Edit["Edit reviewed authored JSON<br/>selected baseline or theme overlay"]
    Edit --> FullAudit
    FullAudit --> Pass{Per-kind floors pass?}
    Pass -->|no| Proposal
    Pass -->|yes| Stamp["Write audit stamp<br/>tree hash + covered appearances"]
    Stamp --> Compile["Compile existing authored tree"]
    Compile --> Default["Default outputs<br/>CSS · Sass · JS/types · theme · docs"]
    Compile -.-> Visualizer["visualizer.html<br/>only when requested"]
    Compile -.-> Package["--package workspace<br/>optional"]
    Default --> Done([Audited and compiled outputs])

    Bootstrap["Separate fresh-tree bootstrap"] --> BootReview{Human reviews proposal?}
    BootReview -->|approved| Generate["generate<br/>empty destination only"]
    BootReview -->|rejected| NoTree([No token tree written])
    Generate --> Existing

    classDef step fill:#90EE90,stroke:#2b8a3e,stroke-width:2px,color:#000
    classDef decision fill:#FFD700,stroke:#d9480f,stroke-width:2px,color:#000
    classDef result fill:#87CEEB,stroke:#1864ab,stroke-width:2px,color:#000
    classDef stop fill:#FFB6C1,stroke:#c92a2a,stroke-width:2px,color:#000

    class Existing,Audit,Proposal,Edit,FullAudit,Stamp,Compile,Default,Visualizer,Package,Generate step
    class Mode,Need,Review,Pass,BootReview decision
    class Findings,Done,NoTree result
```

Ordinary `sync` compilation requires a matching passing audit stamp covering every emitted appearance. The CLI's explicit `--allow-unaudited` flag is a bypass for deliberate, user-requested output; it is not the normal token-skill path, not a substitute for review, and not evidence of accessibility or design acceptance. Optional workspace packaging emits a `package.json` with `.`, `./css` and `./theme` exports; it is not an unconditional stage of every build.

Each published `skills/<skill>/` is one installable package assembled by `scripts/build-all.mjs` from skill-authored sources, shared resources and generated artifacts; it is not a literal 1:1 copy. Editable roots are `src/skills/`, `src/shared/` and prototype-owned `src/workbench/`; `skills/` is committed generated distribution for `npx skills add` (skills.sh) discovery and release packaging. The standalone CLI entry point (`src/cli/index.ts`) bundles into `skills/kami-design-tokens/scripts/token-engine.mjs` and is registered as `"bin": { "token-engine": "skills/kami-design-tokens/scripts/token-engine.mjs" }`.

In v2.0, the 7 legacy micro-skills (`ask-kami`, `token-extract`, `token-style`, `token-math`, `token-audit`, `token-build`, `improve-design-system`) were retired; all capabilities are consolidated into the unified `kami-design-tokens` skill and the `token-engine` CLI. `kami-design-token-setup` is a hand-invoked setup skill. It ships a copy of the token engine with its token, visualizer, diagnostic-report and shared Kami presentation templates, installs that runtime set project-locally, and seeds tokens only when no authored tree exists; Sass 7-1 integration is conditional on a detected Sass tree, while an explicitly approved new Sass 7-1 starter is copied only into an absent/empty styles root. Existing Sass trees receive only a reviewed generated-token bridge. `kami-design-prototype` is a model-invoked consumer skill with the single `workbench.mjs` CLI (`scaffold`, `build`, `grid`). Its editable foundation is `assets/scaffold/`; the prebuilt served `index.html`, `preview.html`, `build/workbench.js` and `build/workbench.css` pair is published as `assets/templates/`. Scaffold, grid and help run with Node alone, while rebuilding edited workspace sources requires an explicitly available Vite 8 toolchain. Its session trials never adopt application tokens; adoption stays gated behind `kami-design-tokens`. The prior scriptless full implementation remains archived at `docs/archive/prototype-workbench/`.

Resource origins at publication:
Resource origins at publication are role-based, not uniform mirrors. Optional resource directories exist only where a skill's behavior uses them; the directory allowlist in `scripts/lint-skills.mjs` remains the mechanical boundary, so identical skeletons and empty folders are not required. In this document, `templates/` means the named subtree's documented role: artifact schemas, shared protocol, and approved starter/bootstrap payloads are separate consumer contracts rather than one copy rule. Prototype `assets/scaffold/` is editable foundation, `assets/examples/` holds optional worked-example overlays, and generated `assets/templates/` is served output; a top-level `templates/design-workspace/` is shared protocol, not the prototype's served snapshot. Repo-level `evals/` remains the current behavioral-evidence home; the generic build/lint allowance for skill-local `evals/` does not require creating one.

| Destination                                                               | Origin                                                                                                                        | Role / edit policy                                                                                                                       |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `skills/<skill>/`                                                         | `src/skills/<skill>/`; optional `templates`, `assets`, `examples`, `references`, `agents` and `evals` are copied when present | Skill-authored package sources; edit the corresponding source directory, never generated output.                                         |
| `skills/kami-design-tokens/templates/`                                    | Full `src/shared/templates/`                                                                                                  | Authored shared inputs copied into the package; the published copy is distribution, not computed output.                                 |
| `skills/kami-design-token-setup/templates/tokens/`                        | `src/shared/templates/tokens/`                                                                                                | Same authored token baseline as the shared collection; the table records the injected subset, not reduced token content.                 |
| `skills/<ui-skill>/templates/kami-ui/`                                    | `src/shared/templates/kami-ui/` (plus pinned `vendor/basecoat-1.1.0/`)                                                        | One authored presentation source for site-plan, prototype, tokens, setup and the guide's explicitly launched read-only workspace view. Packaged copies are distribution. |
| `skills/<ui-skill>/…/ui/`                                                 | The staged `templates/kami-ui/` subtree                                                                                       | Same authored presentation, copied into each consumer scaffold snapshot so `src/ui/` is workspace-owned input, not an install lookup.    |
| Every other `skills/<skill>/templates/design-workspace/`                  | `src/shared/templates/design-workspace/`                                                                                      | Authored shared protocol injected at publication; change `src/shared/templates/design-workspace/`, not installed copies.                 |
| `skills/kami-design-{tokens,token-setup}/assets/`                         | `src/shared/assets/`                                                                                                          | Authored/shared bootstrap resource copied verbatim; the published copy is distribution.                                                  |
| `skills/kami-design-token-setup/scripts/token-engine.mjs`                 | Staged `kami-design-tokens` bundle                                                                                            | Same built binary copied from the staged tokens package; do not author it separately in setup.                                           |
| `skills/kami-design-prototype/assets/scaffold/components/color-tools.mjs` | `src/workbench/workbench-colors.ts` portable browser helper                                                                   | Generated at publication into the staged scaffold; source imports rely on that assembly, so raw `src/skills/` is not a runnable package. |
| `skills/kami-design-prototype/assets/templates/`                          | Staged scaffold built into a disposable `public/` tree by `workbench.mjs build --toolchain <repoRoot>`                        | Generated served snapshot, copied to consumer `public/`; author consumer `src/`, never this subtree or consumer `public/`.               |

## 2. Module contracts (`src/shared/`, `src/cli/`, `src/workbench/`)

| Module                      | Owns                                                                                                                    | Selected exports                                                                                                                                                                                                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `types.ts`                  | DTCG 3-tier types, optional bootstrap `StyleSpec`, audit/build option and report types                                  | `DesignToken`, `TokenGroup`, `OklchColor`, `ColorRamp`, `StyleSpec`, `ContrastResult`, `RemedySuggestion`, `AuditReport`, `BuildTokensOptions`                                                                                                                                              |
| `colors.ts`                 | OKLCH engine on `colorjs.io/fn` partials; registers only `sRGB` + `OKLCH` (rest tree-shaken)                            | `parseToOklch`, `dtcgToOklch`, `formatOklch`, `oklchToHex`, `dtcgColorValue`, `checkContrast`, `buildRamp` (anchor lands exactly on step 500; chroma tapers 100%→10% by offset distance), `clampToSrgb`                                                                                     |
| `roles.ts`                  | Semantic role path constants and canonical audit contrast pairs matrix                                                  | `SEMANTIC_ROLE_PATHS`, `AUDIT_PAIRS`, `FEEDBACK_ROLES`, `feedbackBgPath`, `feedbackTextPath`, `paletteRoleExtensions`, `paletteRoleOf`                                                                                                                                                      |
| `color-names.ts`            | Vendored 144-color naming dataset and nearest-color resolution                                                          | `nearestColorName`, `COLOR_NAMES`                                                                                                                                                                                                                                                           |
| `scales.ts`                 | Modular type (`base × ratioⁿ`), 4px spacing, vertical rhythm baseline, radius                                           | `typographyScale`, `baselinePx`, `pairedLineHeights`, `rhythmScale`, `spacingScale` (comfortable 1.0 / compact 0.875), `radiusScale`                                                                                                                                                        |
| `tokens.ts`                 | Baseline/theme composition, traversal, flattening, tier validation and alias resolution                                 | `loadTokenTree`, `LoadedTokenTree`, `tokenThemes`, `tokenSourceFiles`, `findTokenFiles`, `flattenTokens`, `deepMerge`, `walkTokenLeaves`, `validateTierDependencies`, `setTokenLeaf`, `overlayViolation`, `TOKEN_TIER_DIRS`, `THEME_DIR`, `DEFAULT_THEME`, `formatTierIssue`, `tokensDirNotFound` |
| `aliases.ts`                | Whole-value `{alias}` grammar and chain walker with value/missing/cycle/depth ends                                      | `aliasTarget`, `isAlias`, `containsAlias`, `followAliasChain`, `MAX_ALIAS_DEPTH`                                                                                                                                                                                                            |
| `naming.ts`                 | Kebab-case identifier grammar and camelCase segment conversion                                                          | `KEBAB_CASE`, `kebabCase`                                                                                                                                                                                                                                                                   |
| `guard.ts`                  | Output provenance and overwrite protection, informative authored drift/bootstrap receipts, and theme-covered stamps     | `checkTokensProvenance`, `writeTokensProvenance`, `checkCssProvenance`, `writeCssProvenance`, `checkAuditStamp`, `writeAuditStamp`, `removeAuditStamp`, `computeTreeHash`, `assertSafeOutDir`, `specInputHash`, `checkSpecBinding`, `decideWrite`, `publishCssOutputs` |
| `spec.ts`                   | `StyleSpec` parser, validator, and default normalizer                                                                   | `loadStyleSpec`, `validateStyleSpec`, `normalizeStyleSpec`, `GENERATED_THEMES`                                                                                                                                                                                                              |
| `token-plan.ts`             | Tier-1 primitive and semantic file planning from `StyleSpec`                                                            | `planTokenFiles`, `PlannedTokenFile`                                                                                                                                                                                                                                                        |
| `theme-plan.ts`             | Bootstrap theme proposals and recipe-override validation; not durable post-review application edits                     | `planThemes`, `PlannedTheme`                                                                                                                                                                                                                                                                |
| `audit-report.ts`           | Token contrast audit runner, per-theme evaluation, remedy suggestion generation, and delta scorecards                   | `evaluateTheme`, `evaluateAudit`, `computeDeltaScorecard`, `renderDeltaScorecardTable`, `AuditFloors`, `AuditResult`, `PreAuditBaseline`                                                                                                                                                    |
| `audit-policy.ts`           | Single requested WCAG/APCA floor policy: explicit options, then an intentionally supplied spec, then defaults           | `AuditPolicy`, `resolveAuditPolicy`, `DEFAULT_MIN_RATIO`, `DEFAULT_MIN_APCA`                                                                                                                                                                                                                |
| `audit-baseline.ts`         | Pre-audit baseline file names and default baseline path discovery                                                       | `PRE_AUDIT_BASELINE_JSON`, `PRE_AUDIT_BASELINE_MD`, `findPreAuditBaseline`                                                                                                                                                                                                                  |
| `compiler.ts`               | Public single-theme build entry: `buildTokens` artifact emission + narrow in-memory `compileCssDictionary` seam (alias-preserving, unit-preserving, name-mapped, delta-filterable) | `buildTokens`, `CompiledOutputs`, `compileCssDictionary`, `CompileCssDictionaryOptions`, `CompileCssDictionaryResult`                                                                                                                                                                       |
| `compiler-dictionary.ts`    | Resolved-token wrapper over the Style Dictionary dictionary                                                             | `ResolvedToken`, `SdToken`, `ResolvedDictionary`, `tokenValue`, `extractAllTokens`                                                                                                                                                                                                          |
| `compiler-transforms.ts`    | The eight Style Dictionary value/name transforms and their unit helpers                                                 | `oklchTransform`, `dimensionRemTransform`, `dimensionPreserveTransform`, `dimensionToCss`, `durationCssTransform`, `cubicBezierCssTransform`, `shadowCssTransform`, `fontFamilyCssTransform`, `fontWeightCssTransform`                                                                      |
| `compiler-formats.ts`       | Output formats: Tailwind v4 `@theme`, CSS variables, SCSS aliases, ESM and `.d.ts`                                      | `TokenFormatArgs`, `TokenFormat`, `tailwindV4ThemeFormat`, `cssVariablesFormat`, `scssAliasesFormat`, `toIdentifier`, `javascriptEsmFormat`, `typescriptDeclarationsFormat`                                                                                                                 |
| `compiler-docs.ts`          | DESIGN.md and components.md doc formats                                                                                 | `componentSpecsFormat`, `designMdFormat`, `hexOfValue`                                                                                                                                                                                                                                      |
| `compiler-visualizer.ts`    | Visualizer model construction and HTML format wrapper                                                                   | `buildVisualizerModel`, `visualizerHtmlFormat`                                                                                                                                                                                                                                              |
| `compiler-engine.ts`        | Style Dictionary v5 hooks registry and programmatic engine factory (inline token merge, no config file)                 | `engineHooks`, `EngineFile`, `createEngine`                                                                                                                                                                                                                                                 |
| `compiler-themes.ts`        | Multi-theme orchestration: per-theme artifacts, `[data-theme]` overrides, profile token loading                         | `themeSelector`, `BuildMultiThemeOptions`, `buildMultiThemeTokens`, `loadThemeTokens`                                                                                                                                                                                                       |
| `artifacts.ts`              | Build artifact registry: emitted names, required and per-theme selection                                                | `ARTIFACTS`, `ARTIFACT_NAMES`, `REQUIRED_ARTIFACT_NAMES`, `selectArtifacts`, `artifactNames`, `perThemeArtifactName`, `perThemeArtifactNames`                                                                                                                                               |
| `visualizer.ts`             | Single-file interactive visualizer HTML inspection surface                                                              | `renderVisualizerHtml`, `VisualizerModel`                                                                                                                                                                                                                                                   |
| `ui.ts`                     | Shared Kami presentation loader and strict text/fragment template binding                                               | `readKamiUiResources`, `renderKamiTemplate`, `KamiUiResources`                                                                                                                                                                                                                              |
| `html.ts`                   | HTML text escaping for template-bound copy                                                                              | `escapeHtmlText`                                                                                                                                                                                                                                                                            |
| `ui-profiles.ts`            | UI-library profile builder (shadcn, bootstrap, primevue, antd, mui, chakra, radix, fluent)                              | `buildUiProfile`, `renderProfile`                                                                                                                                                                                                                                                           |
| `profile-registry.ts`       | Canonical UI-library profile identifiers, file names and artifact destination mappings                                  | `profileFileName`, `UI_PROFILE_IDS`, `UiProfileId`                                                                                                                                                                                                                                          |
| `figma.ts`                  | Lossy DTCG ↔ Figma Variables REST format conversion plus file-level import/export cores                                 | `dtcgTokensToFigma`, `figmaVariablesToDtcg`, `toFigmaFile`, `fromFigmaFile`, `exportFigmaVariables`, `importFigmaVariables`, `loadTokenTrees`, `ExportFigmaOptions`, `ImportFigmaOptions`                                                                                                   |
| `exit-codes.ts`             | Standard exit code taxonomy across CLI and subcommands (OK=0, USAGE=2, REFUSAL=3, AUDIT=4, VALIDATION=5)                | `EXIT`, `ExitCode`                                                                                                                                                                                                                                                                          |
| `generate.ts`               | Three-tier DTCG bootstrap from `StyleSpec` into an empty destination, with receipt; never replacement                   | `generateTokens`, `GenerateTokensOptions`, `GenerateTokensResult`                                                                                                                                                                                                                           |
| `audit.ts`                  | Authored-tree contrast and accessibility validation; dry-run, success stamp and obsolete-stamp removal                  | `auditTokens`, `AuditTokensOptions`, `AuditTokensResult`                                                                                                                                                                                                                                    |
| `build.ts`                  | Core multi-theme and UI profile CSS/TS compiler with Style Dictionary v5 programmatic engine                            | `compileTokens`, `CompileTokensResult`                                                                                                                                                                                                                                                      |
| `build-plan.ts`             | compileTokens preflight: format/spec/theme/profile validation, audit stamp and output path list; reads filesystem, writes nothing | `planBuild`, `BuildPlan`, `CompileTokensOptions`                                                                                                                                                                                                                                            |
| `build-verify.ts`           | Post-build internal consistency checks on emitted tokens.css/theme.css                                                  | `verifyGeneratedFiles`, `verifyBuildOutputs`                                                                                                                                                                                                                                                |
| `extract.ts`                | Core extraction orchestration: scan a project and write a candidate tokens.config.json                                  | `extractSpec`, `ExtractSpecOptions`, `ExtractSpecResult`                                                                                                                                                                                                                                    |
| `extract-compose.ts`        | Extraction evidence model and candidate StyleSpec composition: candidate ranking and palette-role classification        | `DesignFrontmatter`, `ColorCandidate`, `ExtractionEvidence`, `ComposedSpec`, `ColorRole`, `roleForColorName`, `rememberRole`, `candidateWeight`, `rankCandidates`, `composeStyleSpec`                                                                                                       |
| `extract-scan.ts`           | Source-file scanning: colour/font/radius signal capture into ScanState and the deterministic source walk                | `ScanState`, `createScanState`, `nameScore`, `parseDesignFrontmatter`, `recordCandidate`, `captureTypographySignals`, `scanTextColors`, `scanFile`, `findSourceFiles`                                                                                                                       |
| `extract-render.ts`         | Rendered-page capture via optional Playwright with HTML-text fallback scan                                              | `RenderedCapture`, `CapturePage`, `RenderedTarget`, `captureWithPlaywright`, `scanRenderedTarget`                                                                                                                                                                                           |
| `extract-baseline.ts`       | Pre-audit contrast baseline: fg/bg pair extraction and markdown report                                                  | `extractColorPairs`, `renderPreAuditMarkdown`                                                                                                                                                                                                                                               |
| `route.ts`                  | Core codebase state detection and routing recommendations                                                               | `routeProject`, `RouteProjectOptions`, `RouteProjectResult`                                                                                                                                                                                                                                 |
| `scaffold.ts`               | Companion config generation for Prettier, Biome, Stylelint, and Tailwind                                                | `scaffoldConfigs`, `ScaffoldConfigsOptions`, `ScaffoldFileResult`, `ScaffoldConfigsResult`                                                                                                                                                                                                  |
| `cli-flags.ts`              | Declarative CLI command specs: summaries, flag shapes and `--help` usage formatter                                      | `usageText`, `COMMANDS`, `COMMAND_KEYS`, `CommandSpec`, `CommandKey`                                                                                                                                                                                                                        |
| `cli-parse.ts`              | Strict declaration-driven flag parser for skill CLIs and repo scripts (UsageError maps to exit 2)                       | `parseFlags`, `UsageError`, `FlagSpec`, `ParsedFlags`                                                                                                                                                                                                                                       |
| `paths.ts`                  | Portable skill paths (`import.meta.url`) vs cwd-relative user paths, fallback template resolution                       | `scriptDir`, `skillRoot`, `templatePath`, `fromCwd`, `isMainModule`, `resolveSkillPathPlaceholders`                                                                                                                                                                                         |
| `path-containment.ts`       | Canonicalize through the deepest existing ancestor; containment with OS-aware case folding                              | `canonicalize`, `isWithin`                                                                                                                                                                                                                                                                  |
| `local-server.ts`           | Loopback HTTP server lifecycle: tracked sockets, bound-port introspection, idempotent close, signal wiring              | `createLocalServer`, `closeOnSignal`, `LocalServerHandle`                                                                                                                                                                                                                                   |
| `system-state.ts`           | System inspection and path resolution for spec, tokens, audit stamp, and codebase context                               | `inspectSystem`, `detectCodebaseContext`, `resolveSystemPaths`, `SystemPaths`, `SystemState`, `CodebaseContext`, `SpecState`                                                                                                                                                                |
| `diagnose.ts`               | Diagnosis orchestration plus shared finding/action/result types                                                         | `diagnoseDesignSystem`, `Finding`, `NextAction`, `Diagnosis`                                                                                                                                                                                                                                |
| `diagnose-findings.ts`      | Findings generation: one private section per numbered check, severity/id-sorted                                         | `collectFindings`                                                                                                                                                                                                                                                                           |
| `diagnose-actions.ts`       | Next-action planning from authored-tree state                                                                           | `planNextActions`                                                                                                                                                                                                                                                                           |

### token-engine CLI (`src/cli/`)

The CLI layer is a thin adapter over the shared cores: it owns argv handling, `--help` and usage rendering, exit-code mapping and console output. `src/shared/` cores never see argv. The bundle compiles into `skills/kami-design-{tokens,token-setup}/scripts/token-engine.mjs`, so only those two skills' freshness depends on `src/cli/`.

| Module              | Owns                                                                                             | Selected exports                                              |
| ------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `index.ts`        | Dispatch, global usage, the main-module guard and pure-helper re-exports                           | `runCli`, `usage`                                           |
| `command.ts`      | One entry path per command: `--help`, strict parse against `COMMANDS`, UsageError → exit 2     | `runCommand`, `CLI_URL`, `CommandHandler`                 |
| `registry.ts`     | Command-key → adapter dispatch table, ordered as `COMMAND_KEYS`                                  | `COMMAND_RUNNERS`                                             |
| `commands/<key>.ts` | One adapter per declared command: flag-to-option mapping, core invocation and output rendering | `runSync`, `runInit`, `runAudit`, `runBuild`, `runExtract`, `runGenerate`, `runScaffold`, `runRoute`, `runDiagnose`, `runFigma` |

### Prototype runtime (`src/workbench/`)

These modules are owned by `kami-design-prototype` and are not part of the shared engine. Only that skill's freshness depends on them; `src/shared/` stays the seam every skill imports.

| Module                  | Owns                                                                                                        | Selected exports                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `workbench-tokens.ts`   | Workbench sandbox/shell token authority: source loading, tier validation, CSS/name metadata compilation     | `loadWorkbenchTokenSources`, `buildWorkbenchTokenCss`, `WorkbenchTokenMetadata`                                     |
| `workbench-colors.ts`   | Browser-safe workbench color SDK (ramps, contrast, inspection); re-exports shared `dtcgToOklch`             | `inspectColor`, `formatColor`, `formatRampLabel`, `contrastStatus`, `isInSrgb`, `calculateOklchRamp`, `dtcgToOklch` |
| `workbench-build.ts`    | Workbench workspace builder: token compile + programmatic Vite pair build, managed TypeScript gate, owned atomic publish, exit codes | `buildWorkbench`, `resolveViteToolchain`, `resolveTypeScriptCompiler`, `checkManagedProjectTypes`, `validateWorkbenchOutput`, `isPreviewOutputFile`, `WorkbenchBuildError` |
| `workbench-scaffold.ts` | Workspace scaffolding, example selection and safe copy/rename into place                                    | `scaffoldWorkbench`, `WorkbenchScaffoldError`                                                                       |
| `workbench-server.ts`   | Local static origin for a published `public/` tree: workbench or Preview-only surface, no-store, inventory revalidation | `startWorkbenchServer`, `WorkbenchServer`                                                                            |
| `workbench-export.ts`   | Uploadable static Preview client from a validated `public/` tree; explicit empty destination                  | `exportWorkbenchPreview`                                                                                             |
| `workbench-grid.ts`     | Grid geometry math (overall width = N columns + gutters)                                                    | `calculateGrid`, `GridGeometry`                                                                                     |

## 3. Token tiers and alias discipline

```mermaid
graph LR
    subgraph Tier1 ["Tier 1: primitive/ (raw values)"]
        direction TB
        Ramps["🎨 Color ramps<br/>color.primary.50..950<br/>color.neutral.50..950"]
        Dims["📏 Spatial primitives<br/>spacing.4: 1rem<br/>radius.md: 8px"]
        Type["🔤 Typography primitives<br/>font-size.base: 1rem<br/>font-family.sans: Inter"]
    end

    subgraph Tier2 ["Tier 2: semantic/ (shared baseline + sparse themes/<name>/ overlays)"]
        direction TB
        SemColor["🎨 Semantic color<br/>text.primary → {color.neutral.900}<br/>text.secondary → {color.neutral.700}<br/>bg.canvas → {color.neutral.50}<br/>bg.surface → {color.neutral.100}<br/>action.primary → {color.primary.800}"]
        SemLayout["📐 Semantic layout<br/>layout.inset.md → {spacing.4}"]
        SemRadius["◌ Semantic radius<br/>semantic.radius.control → {radius.md}"]
        SemType["🔤 Semantic type<br/>semantic.font-size.control → {font-size.base}"]
    end

    subgraph Tier3 ["Tier 3: component/ (component aliases)"]
        direction TB
        Btn["🔘 Button<br/>bg → {semantic.color.action.primary}<br/>padding-x → {layout.inset.md}<br/>radius → {semantic.radius.control}"]
        Card["🃏 Card<br/>bg → {semantic.color.bg.surface}<br/>padding → {layout.inset.lg}"]
        Input["⌨️ Input<br/>bg → {semantic.color.bg.canvas}<br/>focus-border → {semantic.color.border.focus}"]
    end

    Gate["🔐 Audit gate<br/>tier direction · alias resolution (≤16)<br/>per-kind contrast floors<br/>stamp covers emitted appearances"]

    Ramps --> SemColor
    Dims --> SemLayout
    Dims --> SemRadius
    Type --> SemType
    SemColor --> Btn
    SemColor --> Card
    SemColor --> Input
    SemLayout --> Btn
    SemLayout --> Card
    SemLayout --> Input
    SemRadius --> Btn
    SemRadius --> Input
    SemType --> Btn
    SemType --> Input

    Tier2 -.-> Gate
    Tier3 -.-> Gate

    classDef tier1 fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#000
    classDef tier2 fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#000
    classDef tier3 fill:#FFF3E0,stroke:#E65100,stroke-width:2px,color:#000
    classDef gate fill:#FCE4EC,stroke:#C2185B,stroke-width:2px,color:#000

    class Ramps,Dims,Type tier1
    class SemColor,SemLayout,SemRadius,SemType tier2
    class Btn,Card,Input tier3
    class Gate gate
```

- Tier is determined by the source directory, not by the first segment of a dotted token path. `layout.*` in `semantic/spacing.tokens.json` is a semantic tier alias even though its root key is not `semantic`.
- `primitive/` — only raw values, organized by color, typography, spacing, radius, grid, shadow, animation and z-index. Dimensions carry their authored unit; `rem` and `px` are both valid.
- `semantic/` — the shared light/default baseline, alias-only. Category files bind `color`/`semantic.color`, `spacing`/`layout.*`, `radius`/`semantic.radius`, and `typography`/`semantic.font-size` to primitive targets.
- `component/` — alias-only component bindings to semantic color, radius, type and layout roles. A component alias may target `layout.*`; that target remains semantic-tier.
- `themes/<name>/` — sparse alias patches of existing baseline paths; unchanged tokens inherit the baseline. Overrides must match an existing path and preserve compatible type/tier identity. The theme directory and token path establish identity; matching category filenames only aid review.
- Audit validates tier direction, alias resolution (cycle depth ≤16), existing-path/override discipline, and contrast under per-kind defaults: text WCAG 4.5:1 / APCA |Lc| 60, border 3:1 / 30, decorative 1:1 / 0. `AUDIT_PAIRS` in `roles.ts` defines the checked role pairs. `--min-ratio` and `--min-apca` adjust only text floors. `build` requires stamp coverage for the appearances it emits.

## 4. Build pipeline — decisions that fixed real failures

1. **One Vite pass per skill** (`scripts/build-all.mjs`, `scripts/build-engine.mjs`, `SKILL_ENTRY`, Rolldown `codeSplitting: false`). A single multi-entry build emits shared `_chunks/`, so a copied skill folder breaks. Per-skill passes inline shared code into each skill's standalone `.mjs`, staged into a temp dir and atomically published to `skills/`. `scripts/build-engine.mjs` owns entry discovery, package hashing and build stamps/`isSkillStale` (freshness inputs: the skill's `src/skills/<skill>/` tree, `src/shared/`, toolchain files, `src/workbench/` for `kami-design-prototype` only, and `src/cli/` for the two CLI-bundling skills `kami-design-tokens`/`kami-design-token-setup`); `scripts/build-all.mjs` and `vite.config.ts` own build-pass orchestration and the internal helper filter; `scripts/link-skills.mjs` invokes the freshness check. CI diff-gates committed `skills/` against a fresh build.
2. **SSR/Node build on Vite 8 / Rolldown** (`node` export condition scoped via `ssr.resolve` + `environments.ssr.resolve`, `ssr: { target: 'node', noExternal: true }`, Node builtins, Prettier and Playwright external, `#!/usr/bin/env node` banner). Vite 8 / Rolldown's default minifier is Oxc; the portable browser helper is the exception: it targets ES2022, uses no Node SSR transform and has no shebang. Default client conditions resolve SD's `./fs` export to the browser memfs shim — outputs go to memory and zero files land on disk. The `treeshake.moduleSideEffects` predicate retains SD's `fs-node.js` side effect (its top-level `setFs()` call swaps memfs → node:fs); a blanket `false` drops it and silently restores memfs. Rolldown also retains colorjs.io's full color-space registry (+~65 kB per skill vs Vite 7) — accepted and documented here.
3. **In-process token merge, inline `tokens`** (`loadTokenTree`/`tokenSourceFiles` in `tokens.ts`). SD's bundled glob loader (`@bundled-es-modules/glob`) does not survive re-bundling into a standalone `.mjs`; build globs are cwd-relative with forward slashes, expanded here instead. `scripts/build-all.mjs` fails closed when a staged resource or expected output file is missing.
4. **Anti-Tampering Guard** (`src/shared/guard.ts`). Generated outputs carry provenance manifests (`.token-engine-tokens-manifest.json` in token trees, `.token-engine-css-manifest.json` in CSS out dirs) with per-file SHA-256 hashes and the input hash. `generate` refuses any non-empty destination, so it can never rewrite a reviewed tree; `build` refuses to overwrite changed or missing manifest files unless `--force` (extra user files never block); `audit` reports provenance drift without failing on authored edits; output dirs equal to/ancestral to cwd or the home dir are refused. Full findings: `docs/security/architecture-audit.md`.
5. **Unified CLI bundling** (`src/cli/index.ts` → `skills/kami-design-tokens/scripts/token-engine.mjs`). A dedicated Vite SSR pass inlines all shared modules, Style Dictionary v5, and color science into a single executable binary (`chmod 0o755`). Packaged as `"bin": { "token-engine": "skills/kami-design-tokens/scripts/token-engine.mjs" }` for checkout usage; installed skills bundle the binary at `<skill-root>/scripts/token-engine.mjs` for standalone agent execution with zero npm dependencies. Shared templates and assets are injected by `syncSkillPackages` as listed in the resource-origin table; the setup package receives its own copy of the CLI bundle.
6. **skills.sh zero-build discovery** (`scripts/build-engine.mjs`). Coding agent package managers like `npx skills add` (skills.sh) clone git repositories and copy skill folders without invoking any build steps. Because `kami-design-tokens` requires its bundled CLI binary (`scripts/token-engine.mjs`) and shared templates, copying raw `src/skills/` produces a non-functional installation. `npm run build` publishes each built package directly into `skills/<skill>/`; `.github/workflows/check.yml` diff-gates committed output with `git status --porcelain -- skills/`.
7. **Workspace explorer and read-only serving.** `kami-design-guide` ships one explicit `workspace-view.mjs serve --workspace <hub>` command: a `127.0.0.1` origin for a fixed hub that serves only packaged shell/CSS/JS, a static five-skill handoff model and JSON observations of the index; it reads no artifact bodies, writes nothing, watches nothing and never executes a skill. Ordinary guide routing still launches no server. Shared UI distribution includes the guide so the view reuses the pinned presentation.

8. **Workbench browser pair and single CLI.** `src/skills/kami-design-prototype/scripts/workbench.ts` exposes `scaffold --root <ws> [--example sample-library|booking|electronics-store]`, `build --root <ws> [--site-plan <plan.md>] [--toolchain <dir>]`, `serve --root <ws> [--surface workbench|preview] [--port <n>]`, `export --root <ws> --out <dir>` and `grid` (one CLI; no separate grid/color-tools executables). A managed workspace owns `src/project/` (typed consumer entry, co-located components, browser `tsconfig.json`) and its rebuild type-checks that subtree with the TypeScript beside the selected Vite toolchain before publishing; legacy workspaces without it keep the Vite-only build. Workspaces keep authored inputs under `src/` and serve generated output from `public/` (HTML + `build/workbench.js` + `build/workbench.css` + ownership marker). Sandbox and shell DTCG sources compile through the narrow `compileCssDictionary` seam (`src/shared/compiler.ts`) and `src/workbench/workbench-tokens.ts`; the browser `src/workbench/workbench-colors.ts` SDK is inlined into the final pair and also published internally as editable scaffold input at `assets/scaffold/components/color-tools.mjs` (ES2022, no Node shebang). `scripts/build-all.mjs` builds the staged scaffold to its `public/` tree with `--toolchain=<repoRoot>` and publishes that as `assets/templates/`. Prebuilt pages and scaffold/grid/help run with Node alone; rebuilding edited workspace sources requires an explicitly available Vite 8 toolchain.

## 5. Verified behavior (tests, packaged smoke, evaluations)

Verification layers:

1. **Automated unit test suite** (`npm test`, `test/**/*.test.mjs` via Node.js built-in `node:test` runner with a repo-local loader/TS resolver; no external test framework). Covers pure engine contracts: OKLCH gamut clamping and ramp anchor landing at step 500 (`test/colors.test.mjs`), modular type scale and rhythm grid baseline snapping (`test/scales.test.mjs`), token tree deep-merge, tier flattening, and alias cycle detection (`test/tokens.test.mjs`), StyleSpec validation, normalization, and catalog-name warnings (`test/spec.test.mjs`), tamper detection, spec binding, and audit stamp lifecycle (`test/guard.test.mjs`), audit contrast pairs and remedy step suggestions (`test/audit.test.mjs`), override path fail-closed validation (`test/theme-plan.test.mjs`), UI profile mappings (`test/ui-profiles.test.mjs`), and CLI command routing (`test/cli.test.mjs`).
2. **Example-tree gold and CSS lint** (`npm run lint:css` via `scripts/sample-css.mjs`). The packaged tokens CLI generates from `tokens.config.example.json`, builds light and dark plus eight UI profiles, compares 12 gold files, and runs Stylelint with repository dependencies. This is example-tree regression proof, not arbitrary-tree portability or runtime browser proof.
3. **Packaged CLI smoke** (`scripts/smoke-design-tokens.mjs`). Executes the packaged CLI across six fixture phases: init dry-run discovery, pre-audit extraction baseline, explicit generate plus sync, artifact assertions, the token-setup seam, and visualizer marker checks. It proves deterministic CLI and packaging behavior at those surfaces; markers do not prove rendered Preview correctness, browser rendering, human acceptance, or agent guidance-following. Additional packaged runners (`scripts/smoke-all.mjs`, `scripts/smoke-skill-contract.mjs`, `scripts/smoke-install.mjs`) cover broader skill, contract and install checks.
4. **Agent evaluation cases** (`evals/`). Behavioral acceptance scenarios run by an agent against the published package (for example `evals/reference-image/SCENARIO.md`) and graded against written criteria, then reported with observed evidence and unverified surfaces. These are manual, evidence-producing runs: no runner executes them in CI, and a `RESULTS*.md` file describes only the run it records. See `evals/README.md`.
