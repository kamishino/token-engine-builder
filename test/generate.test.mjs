import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { EXIT } from '../src/shared/exit-codes.ts';
import { runGenerate } from '../src/shared/generate.ts';
import { specInputHash, TOKENS_MANIFEST_NAME } from '../src/shared/guard.ts';
import { loadStyleSpec } from '../src/shared/spec.ts';

const exampleSpec = 'src/skills/kami-design-tokens/assets/tokens.config.example.json';

test('runGenerate succeeds on clean re-run and refuses tampered write without --force', () => {
  const dir = mkdtempSync(join(tmpdir(), 'generate-refusal-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const outDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', outDir]), 0);
    assert.equal(runGenerate(['--spec', specPath, '--out', outDir]), EXIT.REFUSAL);
    writeFileSync(join(outDir, 'primitive', 'color.tokens.json'), 'tampered', 'utf8');
    assert.equal(runGenerate(['--spec', specPath, '--out', outDir]), EXIT.REFUSAL);
    assert.equal(runGenerate(['--spec', specPath, '--out', outDir, '--force']), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runGenerate writes a manifest whose inputHash matches specInputHash', () => {
  const dir = mkdtempSync(join(tmpdir(), 'generate-inputhash-'));
  try {
    const outDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', exampleSpec, '--out', outDir]), 0);
    const manifest = JSON.parse(readFileSync(join(outDir, TOKENS_MANIFEST_NAME), 'utf8'));
    const expectedHash = specInputHash(loadStyleSpec(exampleSpec).spec);
    assert.equal(manifest.inputHash, expectedHash);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runGenerate returns 1 when an override has a typo path', () => {
  const dir = mkdtempSync(join(tmpdir(), 'generate-override-typo-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    const specData = JSON.parse(readFileSync(exampleSpec, 'utf8'));
    specData.overrides = {
      light: { 'semantic.color.text.tertiaryy': '{color.neutral.200}' },
    };
    writeFileSync(specPath, JSON.stringify(specData, null, 2), 'utf8');
    const outDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', outDir]), EXIT.VALIDATION);
    assert.equal(existsSync(outDir), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
