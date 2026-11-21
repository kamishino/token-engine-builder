/**
 * token-engine — Unified deterministic CLI for W3C DTCG design tokens.
 *
 * Commands:
 *   sync        Audit the authored tree, then compile it
 *   init        Detect codebase context and initialize tokens.config.json
 *   audit       Verify WCAG 2.1 & APCA contrast floors and check audit stamps
 *   build       Compile tokens to CSS, Tailwind @theme, and typed TS/JS dictionaries
 *   extract     Extract color and typography signals from existing CSS/code
 *   generate    Bootstrap a new 3-tier token tree from an explicit recipe
 *   scaffold    Generate companion configs for Prettier, Biome, Stylelint, or Tailwind
 *   route       Inspect project state and recommend the next action
 *   diagnose    Evaluate design system health, find holes, and report next actions
 *   figma       Import from or export to Figma Variables REST format
 */
import { resolve } from 'node:path';
import { findPreAuditBaseline } from '../shared/audit-baseline.js';
import { DEFAULT_MIN_APCA, DEFAULT_MIN_RATIO } from '../shared/audit-policy.js';
import { auditTokens, runAudit } from '../shared/audit.js';
import { compileTokens, runBuild } from '../shared/build.js';
import { COMMAND_KEYS, usageText, type CommandKey } from '../shared/cli-flags.js';
import { runDiagnose } from '../shared/diagnose.js';
import { EXIT } from '../shared/exit-codes.js';
import { runExtract } from '../shared/extract.js';
import { runFigma } from '../shared/figma.js';
import { runGenerate } from '../shared/generate.js';
import { fromCwd, getArg, hasFlag, isMainModule } from '../shared/paths.js';
import { runRoute } from '../shared/route.js';
import { detectCodebaseContext } from '../shared/system-state.js';
import type { Logger } from '../shared/types.js';

function resolveSpecArg(argv: string[]): string {
  return getArg(argv, '--spec', 'tokens.config.json');
}

export function usage(): string {
  return `Usage: token-engine <command> [options]

Deterministic design token pipeline for W3C DTCG, OKLCH scales, and Style Dictionary.

Commands:
  sync        Audit the authored tree, then compile it
  init        Detect codebase context and initialize tokens.config.json
  audit       Verify WCAG 2.1 and APCA contrast floors and check audit stamps
  build       Compile tokens to CSS, Tailwind @theme, and typed TS/JS dictionaries
  extract     Extract color and typography signals from existing CSS/code
  generate    Bootstrap a new 3-tier token tree from an explicit recipe
  scaffold    Generate companion configs for Prettier, Biome, Stylelint, or Tailwind
  route       Inspect project state and recommend the next action
  diagnose    Evaluate design system health, find holes, and report next actions
  figma       Import from or export to Figma Variables REST format

Options:
  --spec <path>         Path to tokens.config.json (default: tokens.config.json)
  --tokens <dir>        Tokens directory (default: tokens)
  --out <dir>           Build output directory (default: build)
  --theme <name>        Appearance theme to compile: all (default) or a specific theme name
  --selector <sel>      Custom CSS scope selector (e.g. ":host, :root", default: :root)
  --package [name]      Scaffold a monorepo workspace package.json
  --root <dir>          Target project root directory (default: current working directory)
  --baseline <file>     Pre-audit baseline JSON for Before-vs-After scorecard
  --allow-unaudited     Compile CSS even without fresh passing audit stamp
  --force               Overwrite existing outputs deliberately
  --dry-run             Preview actions without writing to disk
  --json                Emit machine-readable JSON output
  --quiet               Suppress progress logs and non-error banners
  --help                Show this help message

Exit codes:
  0  Success
  1  Generic or unexpected runtime failure
  2  Usage error (unknown command, missing argument, or invalid CLI flag)
  3  Guard refusal (destination exists, tampered files, unsafe path, missing audit stamp)
  4  Audit failure (contrast floor or unresolved alias gatekeeper shortfall)
  5  Validation failure (tokens.config.json schema validation, syntax, or JSON parse error)`;
}


export async function runSync(argv: string[]): Promise<number> {
  const rootArg = getArg(argv, '--root');
  const root = rootArg !== undefined ? fromCwd(rootArg) : process.cwd();
  const specArg = getArg(argv, '--spec');
  const specPath = specArg !== undefined ? resolve(root, specArg) : undefined;
  const tokensArg = getArg(argv, '--tokens', 'tokens');
  const tokensDir = resolve(root, tokensArg);
  const outArg = getArg(argv, '--out', 'build');
  const outDir = resolve(root, outArg);
  const theme = getArg(argv, '--theme', 'all');
  const selectorArg = getArg(argv, '--selector');
  const packageArg = getArg(argv, '--package');
  const hasPackage = hasFlag(argv, '--package');
  const packageName = hasPackage ? packageArg || 'tokens' : undefined;
  const baselineArg = getArg(argv, '--baseline');
  const baselinePath = baselineArg ? resolve(root, baselineArg) : findPreAuditBaseline(root);
  const force = hasFlag(argv, '--force');
  const dryRun = hasFlag(argv, '--dry-run');
  const allowUnaudited = hasFlag(argv, '--allow-unaudited');
  const asJson = hasFlag(argv, '--json');
  const quiet = hasFlag(argv, '--quiet') || asJson;
  const log: Logger = quiet ? () => {} : console.log;

  const context = detectCodebaseContext(root);
  log(
    `[token-engine sync] context: ${context.maturity}, runtime: ${context.runtime}, pkg: ${context.packageManager}`,
  );

  // Authored token JSON is the input; sync never extracts or regenerates it.
  log(`[token-engine sync] auditing authored tokens in ${tokensDir} (theme: ${theme})...`);
  const treeCache = new Map<string, unknown>();
  const auditResult = auditTokens({
    tokensDir,
    ...(specPath === undefined ? {} : { specPath }),
    theme,
    ...(baselinePath === undefined ? {} : { baselinePath }),
    treeCache,
    dryRun,
    log,
  });

  if (auditResult.code !== EXIT.OK && !allowUnaudited) {
    const error = `[token-engine sync] audit failed. Fix the reported contrast or token errors, or pass --allow-unaudited.`;
    if (asJson) {
      console.error(
        JSON.stringify({ error, code: auditResult.code, audit: auditResult.report }, null, 2),
      );
    } else {
      console.error(error);
    }
    return auditResult.code;
  }
  if (auditResult.code !== EXIT.OK) {
    log('[token-engine sync] warning: audit failed, proceeding anyway (--allow-unaudited)');
  }

  log(`[token-engine sync] compiling tokens → ${outDir} (theme: ${theme})...`);
  const buildResult = await compileTokens({
    tokensDir,
    outDir,
    theme,
    ...(specPath === undefined ? {} : { specPath }),
    selector: selectorArg ?? (context.runtime === 'shadow-dom' ? ':host, :root' : ':root'),
    ...(packageName === undefined ? {} : { packageName }),
    force,
    allowUnaudited,
    ...(auditResult.treeHash === undefined ? {} : { knownTreeHash: auditResult.treeHash }),
    dryRun,
    silent: asJson,
    log,
  });

  if (buildResult.code !== EXIT.OK) {
    const error = `[token-engine sync] build failed: ${buildResult.error ?? 'unknown error'}`;
    if (asJson) console.error(JSON.stringify({ error, code: buildResult.code }));
    else console.error(error);
    return buildResult.code;
  }

  const themes = auditResult.report === undefined ? [] : Object.keys(auditResult.report.themes);
  if (asJson) {
    console.log(
      JSON.stringify(
        {
          status: dryRun ? 'dry-run' : 'success',
          ...(specArg === undefined ? {} : { spec: specArg }),
          tokensDir,
          outDir,
          themes: themes.length > 0 ? themes : [theme],
          audit: {
            pass: auditResult.code === EXIT.OK,
            minRatio: auditResult.report?.minRatio ?? DEFAULT_MIN_RATIO,
            minApca: auditResult.report?.minApca ?? DEFAULT_MIN_APCA,
          },
          artifacts: buildResult.artifacts ?? [],
        },
        null,
        2,
      ),
    );
  } else if (dryRun) {
    log('\n[token-engine sync] dry-run complete; no files were written.');
  } else {
    log('\n✔ [token-engine sync] pipeline complete! Authored tokens audited and compiled.');
  }

  return EXIT.OK;
}

export async function runCli(argv = process.argv.slice(2)): Promise<number> {
  // Bare invocation or global help request
  if (argv.length === 0 || ((argv[0] === '--help' || argv[0] === 'help') && argv.length === 1)) {
    console.log(usage());
    return EXIT.OK;
  }

  const command = argv[0] ?? '';
  const rest = argv.slice(1);

  // Per-command help routing
  if (hasFlag(rest, '--help')) {
    if ((COMMAND_KEYS as readonly string[]).includes(command)) {
      console.log(usageText(command as CommandKey));
      return EXIT.OK;
    }
    console.error(`unknown command "${command}"\n`);
    console.log(usage());
    return EXIT.USAGE;
  }

  switch (command) {
    case 'sync':
      return runSync(rest);
    case 'init': {
      const root = fromCwd(getArg(rest, '--root', '.'));
      const context = detectCodebaseContext(root);
      console.log(`codebase context: maturity=${context.maturity} runtime=${context.runtime} pkg=${context.packageManager}`);
      if (context.maturity === 'brownfield') {
        const outArg = resolveSpecArg(rest);
        console.log(`existing styling detected; extracting candidate ${outArg}...`);
        return runExtract(['--out', outArg, ...rest]);
      }
      return runRoute(rest);
    }
    case 'audit':
      return runAudit(rest);
    case 'build':
      return runBuild(rest);
    case 'extract':
      return runExtract(rest);
    case 'generate':
      return runGenerate(rest);
    case 'scaffold':
      return runRoute(['--scaffold', ...rest]);
    case 'route':
      return runRoute(rest);
    case 'diagnose':
      return runDiagnose(rest);
    case 'figma':
      return runFigma(rest);
    default:
      if (command.startsWith('-')) {
        // Flag-first invocation with no command defaults to sync
        return runSync(argv);
      }
      console.error(`unknown command "${command}"\n`);
      console.log(usage());
      return EXIT.USAGE;
  }
}

if (isMainModule(import.meta.url)) {
  runCli().then((code) => process.exit(code));
}

// Pure calculation/validation helpers for agent proposals. Importing this module
// performs no writes; the direct-invocation guard above owns CLI execution.
export {
  buildRamp,
  checkContrast,
  dtcgColorValue,
  dtcgToOklch,
  parseToOklch,
} from '../shared/colors.js';
export {
  pairedLineHeights,
  radiusScale,
  spacingScale,
  typographyScale,
} from '../shared/scales.js';
export { readKamiUiResources, renderKamiTemplate } from '../shared/ui.js';
