import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { planBuild } from '../src/shared/build-plan.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { tokenThemes } from '../src/shared/tokens.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

test('planBuild rejects an unknown theme with the existing message', () => {
  const dir = mkdtempSync(join(tmpdir(), 'build-plan-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate(['--spec', exampleSpec, '--out', tokensDir]);

    const result = planBuild({
      tokensDir,
      outDir: join(dir, 'build'),
      theme: 'nope',
    });
    assert.equal(result.ok, false);
    assert.equal(result.code, EXIT.USAGE);
    assert.match(result.error, /theme not found/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('planBuild rejects a missing tokens dir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'build-plan-'));
  try {
    const result = planBuild({
      tokensDir: join(dir, 'tokens'),
      outDir: join(dir, 'build'),
    });
    assert.equal(result.ok, false);
    assert.equal(result.code, EXIT.USAGE);
    assert.match(result.error, /^tokens dir not found:/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('planBuild theme "all" plans per-theme outputs and package.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'build-plan-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'build');
    runGenerate(['--spec', exampleSpec, '--out', tokensDir]);
    const themes = tokenThemes(tokensDir);

    const result = planBuild({ tokensDir, outDir, theme: 'all', packageName: 'tokens' });
    assert.equal(result.ok, true);
    assert.equal(result.plan.isAllThemes, true);
    assert.ok(result.plan.outputPaths.includes(join(outDir, 'tokens.css')));
    for (const t of themes) {
      assert.ok(
        result.plan.outputPaths.includes(join(outDir, `tokens.${t}.css`)),
        `missing tokens.${t}.css in outputPaths`,
      );
    }
    assert.ok(result.plan.outputPaths.includes(join(outDir, 'package.json')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('planBuild creates no files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'build-plan-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'build');
    runGenerate(['--spec', exampleSpec, '--out', tokensDir]);

    const result = planBuild({ tokensDir, outDir });
    assert.equal(result.ok, true);
    assert.equal(existsSync(outDir), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
