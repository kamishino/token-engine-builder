import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runExtract } from '../src/cli/commands/extract.ts';

test('runExtract extracts palette with primary, secondary, and accent roles from CSS', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'extract-test-'));
  try {
    const cssPath = join(dir, 'styles.css');
    writeFileSync(
      cssPath,
      `
      :root {
        --color-primary: #2563eb;
        --color-secondary: #0d9488;
        --color-accent: #f59e0b;
        --radius: 8px;
        font-family: Inter, sans-serif;
      }
    `,
      'utf8',
    );

    const outSpecPath = join(dir, 'tokens.config.json');
    const exitCode = await runExtract(['--root', dir, '--out', outSpecPath, '--force']);

    assert.equal(exitCode, 0);
    const spec = JSON.parse(readFileSync(outSpecPath, 'utf8'));
    assert.equal(spec.palette.length, 3);
    assert.equal(spec.palette[0].role, 'primary');
    assert.equal(spec.palette[1].role, 'secondary');
    assert.equal(spec.palette[2].role, 'accent');
    assert.equal(spec.harmony, undefined);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runExtract returns 1 on project with no color signals without terminating process', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'extract-empty-'));
  try {
    const outSpecPath = join(dir, 'tokens.config.json');
    const exitCode = await runExtract(['--root', dir, '--out', outSpecPath, '--force']);
    assert.equal(exitCode, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runExtract emits harmony analogous when secondary and accent are synthesized', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'extract-single-'));
  try {
    const cssPath = join(dir, 'styles.css');
    writeFileSync(
      cssPath,
      `
      :root {
        --color-primary: #2563eb;
        font-family: Inter, sans-serif;
      }
    `,
      'utf8',
    );

    const outSpecPath = join(dir, 'tokens.config.json');
    const exitCode = await runExtract(['--root', dir, '--out', outSpecPath, '--force']);

    assert.equal(exitCode, 0);
    const spec = JSON.parse(readFileSync(outSpecPath, 'utf8'));
    assert.equal(spec.palette.length, 3);
    assert.equal(spec.harmony, 'analogous');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runExtract with --audit-baseline generates pre-audit JSON and Markdown report', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'extract-baseline-'));
  try {
    const cssPath = join(dir, 'app.css');
    writeFileSync(
      cssPath,
      `
      body {
        background-color: #10131d;
        color: #dae8ea;
      }
      .btn-primary {
        background-color: #38bdf8;
        color: #ffffff;
      }
      .subdued {
        color: #5b858e;
      }
    `,
      'utf8',
    );

    const outSpecPath = join(dir, 'tokens.config.json');
    const exitCode = await runExtract([
      '--root',
      dir,
      '--out',
      outSpecPath,
      '--audit-baseline',
      '--force',
    ]);

    assert.equal(exitCode, 0);

    const baselineJsonPath = join(dir, '.pre-audit-baseline.json');
    const baselineMdPath = join(dir, 'pre-audit-baseline.md');

    assert.ok(readFileSync(baselineJsonPath, 'utf8'));
    assert.ok(readFileSync(baselineMdPath, 'utf8'));

    const baseline = JSON.parse(readFileSync(baselineJsonPath, 'utf8'));
    assert.ok(baseline.pairs.length >= 2);
    assert.ok(baseline.summary.total >= 2);

    const md = readFileSync(baselineMdPath, 'utf8');
    assert.ok(md.includes('# Pre-Audit Baseline Report'));
    assert.ok(md.includes('| Selector | File | Foreground |'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runExtract --out-baseline without a .json suffix keeps the JSON and writes a sibling Markdown report', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'extract-baseline-suffix-'));
  try {
    writeFileSync(
      join(dir, 'app.css'),
      'body { background-color: #10131d; color: #dae8ea; }\n.btn { background-color: #38bdf8; color: #ffffff; }\n',
      'utf8',
    );
    const baselineJsonPath = join(dir, 'baseline');
    const exitCode = await runExtract([
      '--root',
      dir,
      '--out',
      join(dir, 'tokens.config.json'),
      '--audit-baseline',
      '--out-baseline',
      baselineJsonPath,
      '--force',
    ]);
    assert.equal(exitCode, 0);

    const baseline = JSON.parse(readFileSync(baselineJsonPath, 'utf8'));
    assert.ok(baseline.summary.total >= 1);
    const md = readFileSync(join(dir, 'baseline.md'), 'utf8');
    assert.ok(md.includes('# Pre-Audit Baseline Report'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
