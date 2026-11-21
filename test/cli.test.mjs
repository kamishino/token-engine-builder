import assert from 'node:assert/strict';
import console from 'node:console';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runCli, runSync, usage } from '../src/cli/index.ts';
import { COMMAND_KEYS } from '../src/shared/cli-flags.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { runGenerate } from '../src/shared/generate.ts';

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
      'native',
    ]);
    assert.equal(code, 0);
    assert.ok(existsSync(join(dir, '.prettierrc.json')));
    assert.ok(existsSync(join(dir, '.stylelintrc.json')));
    assert.ok(existsSync(join(dir, 'tokens.import.css')));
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
