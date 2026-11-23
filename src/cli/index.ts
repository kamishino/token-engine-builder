/**
 * token-engine — Unified deterministic CLI for W3C DTCG design tokens.
 *
 * Commands: see `COMMANDS` in src/shared/cli-flags.ts (one entry per command key).
 */
import { COMMAND_KEYS, COMMANDS } from '../shared/cli-flags.js';
import { EXIT } from '../shared/exit-codes.js';
import { isMainModule } from '../shared/paths.js';
import { ENGINE_VERSION } from '../shared/version.js';
import { COMMAND_RUNNERS } from './registry.js';

export function usage(): string {
  const lines = COMMAND_KEYS.map((key) => `  ${key.padEnd(12)}${COMMANDS[key].summary}`);
  return `Usage: token-engine <command> [options]

Deterministic design token pipeline for W3C DTCG, OKLCH scales, and Style Dictionary.

Commands:
${lines.join('\n')}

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
  --version             Print the engine version

Exit codes:
  0  Success
  1  Generic or unexpected runtime failure
  2  Usage error (unknown command, missing argument, or invalid CLI flag)
  3  Guard refusal (destination exists, tampered files, unsafe path, missing audit stamp)
  4  Audit failure (contrast floor or unresolved alias gatekeeper shortfall)
  5  Validation failure (tokens.config.json schema validation, syntax, or JSON parse error)`;
}

export async function runCli(argv = process.argv.slice(2)): Promise<number> {
  // Bare invocation or global help request
  if (argv.length === 0 || ((argv[0] === '--help' || argv[0] === 'help') && argv.length === 1)) {
    console.log(usage());
    return EXIT.OK;
  }

  const command = argv[0] ?? '';

  if (command === '--version') {
    console.log(ENGINE_VERSION);
    return EXIT.OK;
  }

  // Flag-first invocation with no command defaults to sync
  if (command.startsWith('-')) {
    return COMMAND_RUNNERS.sync(argv);
  }

  if (!(COMMAND_KEYS as readonly string[]).includes(command)) {
    console.error(`unknown command "${command}"\n`);
    console.log(usage());
    return EXIT.USAGE;
  }

  return COMMAND_RUNNERS[command as keyof typeof COMMAND_RUNNERS](argv.slice(1));
}

if (isMainModule(import.meta.url)) {
  runCli().then((code) => process.exit(code));
}

// Pure calculation/validation helpers for agent proposals. Importing this module
// performs no writes; the direct-invocation guard above owns CLI execution.
export { nearestColorName } from '../shared/color-names.js';
export {
  buildHarmony,
  buildRamp,
  checkContrast,
  dtcgColorValue,
  dtcgToOklch,
  oklchToHex,
  parseToOklch,
} from '../shared/colors.js';
export { pairedLineHeights, radiusScale, spacingScale, typographyScale } from '../shared/scales.js';
export { readKamiUiResources, renderKamiTemplate } from '../shared/ui.js';
