import assert from 'node:assert/strict';
import console from 'node:console';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { runSync } from '../src/cli/commands/sync.ts';
import { runCli, usage } from '../src/cli/index.ts';
import { COMMAND_RUNNERS } from '../src/cli/registry.ts';
import { COMMAND_KEYS, COMMANDS } from '../src/shared/cli-flags.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { routeProject } from '../src/shared/route.ts';
import { scaffoldConfigs } from '../src/shared/scaffold.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

test('scaffold help with force leaves the destination untouched', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-help-immutable-'));
  try {
    writeFileSync(join(dir, '.prettierrc.json'), '{"useTabs": false}\n', 'utf8');
    const before = readdirSync(dir)
      .map((name) => [name, readFileSync(join(dir, name), 'utf8')])
      .sort(([a], [b]) => a.localeCompare(b));
    const code = await runCli([
      'scaffold',
      '--root',
      dir,
      '--formatter',
      'prettier',
      '--force',
      '--help',
    ]);
    assert.equal(code, 0);
    const after = readdirSync(dir)
      .map((name) => [name, readFileSync(join(dir, name), 'utf8')])
      .sort(([a], [b]) => a.localeCompare(b));
    assert.deepEqual(after, before);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runCli init detects context and routes appropriately', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-init-'));
  try {
    const code = await runCli(['init', '--root', dir]);
    assert.equal(code, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runCli scaffold creates companion configs', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-scaffold-'));
  try {
    const code = await runCli([
      'scaffold',
      '--root',
      dir,
      '--formatter',
      'prettier',
      '--linter',
      'stylelint',
      '--css',
      'sass',
      '--styles-root',
      join(dir, 'app', 'styles'),
      '--out',
      join(dir, 'dist', 'tokens'),
    ]);
    assert.equal(code, 0);
    assert.equal(JSON.parse(readFileSync(join(dir, '.prettierrc.json'), 'utf8')).printWidth, 100);
    const ignore = readFileSync(join(dir, '.prettierignore'), 'utf8');
    assert.ok(ignore.includes('dist/tokens/'));
    assert.ok(ignore.includes('app/styles/abstracts/_variables.scss'));
    const stylelint = readFileSync(join(dir, 'stylelint.config.mjs'), 'utf8');
    assert.ok(stylelint.includes("customSyntax: 'postcss-scss'"));
    assert.ok(stylelint.includes('app/styles/vendors'));
    assert.equal(
      stylelint.includes('__'),
      stylelint.includes('__[a-z0-9]'),
      'no placeholder is left',
    );
    assert.equal(existsSync(join(dir, '.stylelintrc.json')), false);
    assert.equal(existsSync(join(dir, 'tokens.import.css')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runSync executes complete pipeline end-to-end in a single pass', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-sync-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'build');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);
    const authoredColor = readFileSync(join(tokensDir, 'semantic', 'color.tokens.json'), 'utf8');

    const code = await runSync([
      '--spec',
      specPath,
      '--tokens',
      tokensDir,
      '--out',
      outDir,
      '--theme',
      'all',
      '--selector',
      ':host, :root',
      '--package',
      '@my-tokens',
      '--force',
    ]);
    assert.equal(code, 0);

    // Verify authored tokens survive sync untouched
    assert.ok(existsSync(join(tokensDir, 'primitive', 'color.tokens.json')));
    assert.ok(existsSync(join(tokensDir, 'semantic', 'color.tokens.json')));
    assert.ok(existsSync(join(tokensDir, 'themes', 'dark', 'semantic', 'color.tokens.json')));
    assert.equal(
      readFileSync(join(tokensDir, 'semantic', 'color.tokens.json'), 'utf8'),
      authoredColor,
    );

    // Verify token-audit stamp
    assert.ok(existsSync(join(tokensDir, '.token-engine-audit.json')));

    // Verify token-build outputs
    assert.ok(existsSync(join(outDir, 'tokens.css')));
    assert.ok(existsSync(join(outDir, 'tokens.js')));
    assert.ok(existsSync(join(outDir, 'tokens.d.ts')));
    assert.ok(existsSync(join(outDir, 'theme.css')));
    assert.ok(existsSync(join(outDir, 'package.json')));

    const css = readFileSync(join(outDir, 'tokens.css'), 'utf8');
    assert.ok(css.includes(':host, :root {'));
    assert.ok(css.includes('@media (prefers-color-scheme: dark)'));

    const pkg = JSON.parse(readFileSync(join(outDir, 'package.json'), 'utf8'));
    assert.equal(pkg.name, '@my-tokens');
    assert.equal(pkg.main, './tokens.js');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runSync refuses overwrite without --force on existing targets, and succeeds with --force', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-refusal-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'build');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    // Run 1: first build
    const code1 = await runSync(['--tokens', tokensDir, '--out', outDir]);
    assert.equal(code1, 0);

    // Run 2: without --force refuses existing derived outputs
    const code2 = await runSync(['--tokens', tokensDir, '--out', outDir]);
    assert.equal(code2, 3);

    // Run 3: with --force overwrites derived outputs successfully
    const code3 = await runSync(['--tokens', tokensDir, '--out', outDir, '--force']);
    assert.equal(code3, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runSync --json outputs parseable JSON report', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-json-'));
  const originalLog = console.log;
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'build');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    let output = '';
    console.log = (...args) => {
      output += args.join(' ') + '\n';
    };
    const code = await runSync([
      '--spec',
      specPath,
      '--tokens',
      tokensDir,
      '--out',
      outDir,
      '--json',
    ]);
    assert.equal(code, 0);
    const parsed = JSON.parse(output.trim());
    assert.equal(parsed.status, 'success');
    assert.equal(parsed.spec, specPath);
    assert.equal(parsed.tokensDir, tokensDir);
    assert.equal(parsed.outDir, outDir);
    assert.deepEqual(parsed.themes, ['light', 'dark', 'high-contrast']);
    assert.equal(parsed.audit.pass, true);
  } finally {
    console.log = originalLog;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runCli propagates EXIT taxonomy exit codes', async () => {
  // 1. Unknown command -> EXIT.USAGE (2)
  const codeUnknown = await runCli(['unknown-subcommand']);
  assert.equal(codeUnknown, EXIT.USAGE);

  const dir = mkdtempSync(join(tmpdir(), 'cli-exit-taxonomy-'));
  try {
    // 2. runSync on syntactically invalid spec file -> EXIT.VALIDATION (5)
    const invalidSpecPath = join(dir, 'invalid-spec.json');
    writeFileSync(invalidSpecPath, '{ "name": "Broken", "palette": [] }', 'utf8');
    const codeValidation = await runSync([
      '--spec',
      invalidSpecPath,
      '--tokens',
      join(dir, 'tokens'),
    ]);
    assert.equal(codeValidation, EXIT.VALIDATION);

    // 3. runCli(['audit']) against failing-contrast fixture -> EXIT.AUDIT (4)
    const validSpecPath = join(dir, 'tokens.config.json');
    const specData = JSON.parse(readFileSync(exampleSpec, 'utf8'));
    specData.palette[0].anchor.l = 0.95;
    writeFileSync(validSpecPath, JSON.stringify(specData, null, 2), 'utf8');

    const tokensDir = join(dir, 'failing-tokens');
    await runCli(['generate', '--spec', validSpecPath, '--out', tokensDir]);
    const codeAudit = await runCli(['audit', '--tokens', tokensDir]);
    assert.equal(codeAudit, EXIT.AUDIT);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('usage lists every declared command and describes sync as audit then compile', () => {
  const text = usage();
  for (const key of COMMAND_KEYS) {
    assert.ok(
      text.split('\n').some((line) => line.startsWith(`  ${key} `)),
      `usage() omits the "${key}" command`,
    );
  }
  const syncLine = text.split('\n').find((line) => line.startsWith('  sync '));
  assert.equal(syncLine.includes('extract'), false, 'sync never extracts');
  assert.ok(syncLine.includes('Audit the authored tree, then compile it'));
});

test('cli-flags stays loadable without a resolver and its audit placeholders match the policy defaults', async () => {
  const { COMMANDS } = await import('../src/shared/cli-flags.ts');
  const { DEFAULT_MIN_APCA, DEFAULT_MIN_RATIO } = await import('../src/shared/audit-policy.ts');
  const arg = (flag) => COMMANDS.audit.flags.find((entry) => entry.flag === flag).arg;
  assert.equal(arg('--min-ratio'), String(DEFAULT_MIN_RATIO));
  assert.equal(arg('--min-apca'), String(DEFAULT_MIN_APCA));

  for (const file of ['cli-flags.ts', 'cli-parse.ts']) {
    const source = readFileSync(new URL(`../src/shared/${file}`, import.meta.url), 'utf8');
    const runtimeImports = source
      .split('\n')
      .filter((line) => line.startsWith('import ') && !line.startsWith('import type '));
    assert.deepEqual(runtimeImports, [], `${file} is imported by plain-Node scripts`);
  }
});

test('every command rejects an unknown flag with exit 2', async () => {
  for (const key of COMMAND_KEYS) {
    assert.equal(await runCli([key, '--bogus']), EXIT.USAGE, `${key} --bogus`);
  }
});

test('build --out without a value exits 2 and writes nothing', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-strict-out-'));
  try {
    const code = await runCli(['build', '--tokens', join(dir, 'tokens'), '--out']);
    assert.equal(code, EXIT.USAGE);
    assert.equal(existsSync(join(dir, 'build')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('generate rejects a repeated --spec and accepts --flag=value', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-gen-strict-'));
  try {
    assert.equal(
      await runCli(['generate', '--spec', exampleSpec, '--spec', exampleSpec]),
      EXIT.USAGE,
    );
    const outDir = join(dir, 'tokens');
    assert.equal(await runCli(['generate', `--spec=${exampleSpec}`, `--out=${outDir}`]), EXIT.OK);
    assert.ok(existsSync(join(outDir, 'primitive')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('build --package takes an optional value', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-package-'));
  try {
    const tokensDir = join(dir, 'tokens');
    assert.equal(await runGenerate(['--spec', exampleSpec, '--out', tokensDir]), EXIT.OK);
    const defaultOut = join(dir, 'build-default');
    assert.equal(
      await runCli([
        'build',
        '--tokens',
        tokensDir,
        '--out',
        defaultOut,
        '--package',
        '--force',
        '--allow-unaudited',
      ]),
      EXIT.OK,
    );
    assert.equal(JSON.parse(readFileSync(join(defaultOut, 'package.json'), 'utf8')).name, 'tokens');
    const namedOut = join(dir, 'build-named');
    assert.equal(
      await runCli([
        'build',
        '--tokens',
        tokensDir,
        '--out',
        namedOut,
        '--package',
        'ui',
        '--allow-unaudited',
      ]),
      EXIT.OK,
    );
    assert.equal(JSON.parse(readFileSync(join(namedOut, 'package.json'), 'utf8')).name, 'ui');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('scaffold --formatter outside the declared choices exits 2 and writes nothing', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-scaffold-strict-'));
  try {
    assert.equal(await runCli(['scaffold', '--root', dir, '--formatter', 'foo']), EXIT.USAGE);
    assert.deepEqual(readdirSync(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('build --format outside the declared choices exits 2', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-format-strict-'));
  try {
    assert.equal(
      await runCli(['build', '--tokens', join(dir, 'tokens'), '--format', 'xml']),
      EXIT.USAGE,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('audit --min-ratio requires a numeric value', async () => {
  assert.equal(await runCli(['audit', '--min-ratio', 'abc']), EXIT.USAGE);
});

test('flag-first invocation still dispatches to sync', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-flag-first-'));
  const original = console.log;
  const lines = [];
  console.log = (...args) => lines.push(args.join(' '));
  try {
    const code = await runCli(['--root', dir, '--tokens', join(dir, 'missing'), '--dry-run']);
    assert.notEqual(code, EXIT.OK);
    assert.ok(
      lines.some((line) => line.startsWith('[token-engine sync]')),
      'sync never ran',
    );
    assert.ok(
      lines.every((line) => !line.startsWith('Usage: token-engine <command>')),
      'flag-first printed global usage',
    );
  } finally {
    console.log = original;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('init greenfield routes through state report; brownfield extracts a spec', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-init-cases-'));
  try {
    const greenfield = join(dir, 'empty');
    mkdirSync(greenfield);
    assert.equal(
      await runCli(['init', '--spec', join(dir, 'greenfield.json'), '--root', greenfield]),
      EXIT.OK,
    );

    const brownfield = join(dir, 'site');
    mkdirSync(brownfield);
    writeFileSync(join(brownfield, 'styles.css'), 'body { color: #336699; }\n', 'utf8');
    const specPath = join(dir, 'extracted.json');
    assert.equal(await runCli(['init', '--root', brownfield, '--spec', specPath]), EXIT.OK);
    const spec = JSON.parse(readFileSync(specPath, 'utf8'));
    assert.ok(spec.palette?.length > 0, 'extracted spec carries no palette');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('COMMAND_RUNNERS covers exactly the declared keys and every summary is non-empty', () => {
  assert.deepEqual(Object.keys(COMMAND_RUNNERS), [...COMMAND_KEYS]);
  for (const key of COMMAND_KEYS) {
    assert.ok(COMMANDS[key].summary.length > 0, `${key} has no summary`);
  }
});

test('usage() prints the pinned top-level help text', () => {
  const expected = `Usage: token-engine <command> [options]

Deterministic design token pipeline for W3C DTCG, OKLCH scales, and Style Dictionary.

Commands:
  sync        Audit the authored tree, then compile it
  init        Detect codebase context and initialize tokens.config.json
  audit       Verify WCAG 2.1 and APCA contrast floors and check audit stamps
  build       Compile tokens to CSS, Tailwind @theme, and typed TS/JS dictionaries
  extract     Extract color and typography signals from existing CSS/code
  generate    Bootstrap a new 3-tier token tree from an explicit recipe
  scaffold    Write companion Prettier, Biome, Stylelint and PostCSS configs from the packaged templates
  install     Install or upgrade the project-local engine, or check whether it is current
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
  --version             Print the engine version

Exit codes:
  0  Success
  1  Generic or unexpected runtime failure
  2  Usage error (unknown command, missing argument, or invalid CLI flag)
  3  Guard refusal (destination exists, tampered files, unsafe path, missing audit stamp)
  4  Audit failure (contrast floor or unresolved alias gatekeeper shortfall)
  5  Validation failure (tokens.config.json schema validation, syntax, or JSON parse error)`;
  assert.equal(usage(), expected);
});

test('routeProject returns data only and writes nothing to stdout', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-route-core-'));
  const original = console.log;
  let logged = 0;
  console.log = () => {
    logged += 1;
  };
  try {
    const result = routeProject({ root: dir });
    assert.equal(result.code, EXIT.OK);
    assert.ok(result.state !== undefined);
    assert.ok(Array.isArray(result.nextActions));
    assert.deepEqual(Object.keys(result.summary), ['errors', 'warnings', 'infos']);
    assert.equal(logged, 0);
  } finally {
    console.log = original;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('scaffoldConfigs plans, writes, refuses collisions, and overwrites with force', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cli-scaffold-core-'));
  try {
    const planned = scaffoldConfigs({ root: dir, dryRun: true });
    assert.equal(planned.code, EXIT.OK);
    assert.ok(planned.files.length > 0);
    assert.ok(planned.files.every((file) => file.status === 'planned'));
    assert.deepEqual(readdirSync(dir), []);

    const written = scaffoldConfigs({ root: dir });
    assert.equal(written.code, EXIT.OK);
    assert.ok(written.files.every((file) => file.status === 'written'));

    const collision = scaffoldConfigs({ root: dir });
    assert.equal(collision.code, EXIT.REFUSAL);
    assert.ok(collision.files.every((file) => file.status === 'exists'));

    const forced = scaffoldConfigs({ root: dir, force: true });
    assert.equal(forced.code, EXIT.OK);
    assert.ok(forced.files.every((file) => file.status === 'written'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
