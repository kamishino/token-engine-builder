import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { planNextActions } from '../src/shared/diagnose-actions.ts';
import { inspectSystem, resolveSystemPaths } from '../src/shared/system-state.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

test('planNextActions routes an empty directory to extract or kami-design-tokens by maturity', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-actions-'));
  try {
    const paths = resolveSystemPaths(dir);
    const state = inspectSystem(dir, paths);
    const actions = planNextActions(state, paths, undefined);
    assert.ok(actions.length > 0);
    const expected = state.context.maturity === 'brownfield' ? 'extract' : 'kami-design-tokens';
    assert.equal(actions[0].skill, expected);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('planNextActions routes a generated-but-unaudited tree to audit', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-actions-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate(['--spec', exampleSpec, '--out', tokensDir]);
    const paths = resolveSystemPaths(dir, { tokens: tokensDir });
    const state = inspectSystem(dir, paths);
    const actions = planNextActions(state, paths, undefined);
    assert.equal(actions[0].skill, 'audit');
    assert.ok(actions[0].command.includes('token-engine.mjs audit'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
