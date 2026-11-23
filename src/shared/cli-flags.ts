/**
 * The shipped CLI surface: one declaration per subcommand. Flags drive the
 * `--help` usage line and the SKILL.md parity check in scripts/lint-skills.mjs,
 * which loads this file under plain Node type stripping: keep it free of
 * runtime imports (type-only imports are erased).
 */
import type { FlagSpec } from './cli-parse.js';

export interface CommandSpec {
  /** Replaces the generated usage line (multi-command or bespoke scripts). */
  usage?: string;
  /** One-line description rendered in the top-level `Commands:` block. */
  summary: string;
  flags: readonly FlagSpec[];
}

export const COMMAND_KEYS = [
  'sync',
  'init',
  'audit',
  'build',
  'extract',
  'generate',
  'scaffold',
  'install',
  'route',
  'diagnose',
  'figma',
] as const;

export type CommandKey = (typeof COMMAND_KEYS)[number];

export const COMMANDS: Record<CommandKey, CommandSpec> = {
  sync: {
    summary: 'Audit the authored tree, then compile it',
    flags: [
      { flag: '--root', arg: '<dir>' },
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--tokens', arg: '<dir>' },
      { flag: '--out', arg: '<dir>' },
      { flag: '--theme', arg: 'light|dark|all' },
      { flag: '--selector', arg: '<css-selector>' },
      { flag: '--package', arg: '[name]', optionalValue: true },
      { flag: '--baseline', arg: '<pre-audit-baseline.json>' },
      { flag: '--force' },
      { flag: '--dry-run' },
      { flag: '--allow-unaudited' },
      { flag: '--json' },
      { flag: '--quiet' },
    ],
  },
  init: {
    summary: 'Detect codebase context and initialize tokens.config.json',
    flags: [
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--root', arg: '<dir>' },
      { flag: '--force' },
      { flag: '--dry-run' },
      { flag: '--json' },
    ],
  },
  audit: {
    summary: 'Verify WCAG 2.1 and APCA contrast floors and check audit stamps',
    flags: [
      { flag: '--tokens', arg: '<dir>' },
      { flag: '--theme', arg: '<name>|all' },
      { flag: '--min-ratio', arg: '4.5' },
      { flag: '--min-apca', arg: '60' },
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--baseline', arg: '<pre-audit-baseline.json>' },
      { flag: '--dry-run' },
      { flag: '--json' },
    ],
  },
  build: {
    summary: 'Compile tokens to CSS, Tailwind @theme, and typed TS/JS dictionaries',
    flags: [
      { flag: '--tokens', arg: '<dir>' },
      { flag: '--out', arg: '<dir>' },
      { flag: '--theme', arg: '<name>' },
      { flag: '--selector', arg: '<css-selector>' },
      { flag: '--format', arg: '<css|ts|all>', choices: ['css', 'ts', 'all'] },
      { flag: '--package', arg: '[name]', optionalValue: true },
      { flag: '--prefix', arg: '<name>' },
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--profile', arg: '<id>' },
      { flag: '--visualizer' },
      { flag: '--allow-unaudited' },
      { flag: '--force' },
      { flag: '--dry-run' },
    ],
  },
  extract: {
    summary: 'Extract color and typography signals from existing CSS/code',
    flags: [
      { flag: '--root', arg: '<dir>' },
      { flag: '--url', arg: '<url>' },
      { flag: '--html', arg: '<file.html>' },
      { flag: '--out', arg: '<tokens.config.json>' },
      { flag: '--audit-baseline' },
      { flag: '--out-baseline', arg: '<path>' },
      { flag: '--force' },
      { flag: '--dry-run' },
    ],
  },
  generate: {
    summary: 'Bootstrap a new 3-tier token tree from an explicit recipe',
    flags: [
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--out', arg: '<tokens-dir>' },
      { flag: '--dry-run' },
    ],
  },
  scaffold: {
    summary:
      'Write companion Prettier, Biome, Stylelint and PostCSS configs from the packaged templates',
    flags: [
      { flag: '--root', arg: '<dir>' },
      { flag: '--formatter', arg: 'prettier|biome|none', choices: ['prettier', 'biome', 'none'] },
      { flag: '--linter', arg: 'stylelint|none', choices: ['stylelint', 'none'] },
      { flag: '--css', arg: 'sass|css|tailwind', choices: ['sass', 'css', 'tailwind'] },
      { flag: '--transformer', arg: 'postcss|none', choices: ['postcss', 'none'] },
      { flag: '--styles-root', arg: '<dir>' },
      { flag: '--out', arg: '<dir>' },
      { flag: '--force' },
      { flag: '--dry-run' },
      { flag: '--json' },
    ],
  },
  install: {
    summary: 'Install or upgrade the project-local engine, or check whether it is current',
    flags: [
      { flag: '--root', arg: '<dir>' },
      { flag: '--check' },
      { flag: '--upgrade' },
      { flag: '--dry-run' },
      { flag: '--json' },
    ],
  },
  route: {
    summary: 'Inspect project state and recommend the next action',
    flags: [
      { flag: '--root', arg: '<dir>' },
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--tokens', arg: '<dir>' },
      { flag: '--build', arg: '<dir>' },
      { flag: '--json' },
    ],
  },
  diagnose: {
    summary: 'Evaluate design system health, find holes, and report next actions',
    flags: [
      { flag: '--root', arg: '<dir>' },
      { flag: '--spec', arg: '<tokens.config.json>' },
      { flag: '--tokens', arg: '<dir>' },
      { flag: '--build', arg: '<dir>' },
      { flag: '--report', arg: '<file.html>' },
      { flag: '--force' },
    ],
  },
  figma: {
    usage: `Usage:
  Export to Figma:
    token-engine figma --to-figma <tokens-dir> --out <figma-variables.json> [--force]
  Import from Figma:
    token-engine figma --from-figma <figma-variables.json> --out <tokens-dir> [--force]`,
    summary: 'Import from or export to Figma Variables REST format',
    flags: [
      { flag: '--to-figma', arg: '<tokens-dir>' },
      { flag: '--from-figma', arg: '<figma-variables.json>' },
      { flag: '--out', arg: '<path>' },
      { flag: '--force' },
    ],
  },
};

export function usageText(key: CommandKey): string {
  const spec = COMMANDS[key];
  if (spec.usage !== undefined) return spec.usage;
  const rendered = spec.flags.map((flag) => {
    const val = flag.arg === undefined ? '' : ` ${flag.arg}`;
    return flag.required ? `${flag.flag}${val}` : `[${flag.flag}${val}]`;
  });
  return `Usage: token-engine ${key} ${rendered.join(' ')}`;
}
