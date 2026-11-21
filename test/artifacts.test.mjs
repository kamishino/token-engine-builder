import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARTIFACT_NAMES,
  artifactNames,
  ARTIFACTS,
  perThemeArtifactNames,
  REQUIRED_ARTIFACT_NAMES,
} from '../src/shared/artifacts.ts';

test('artifact manifest is the single source for emitted and guarded names', () => {
  assert.deepEqual(artifactNames(), [
    'tokens.css',
    'tokens.scss',
    'tokens.js',
    'tokens.d.ts',
    'theme.css',
    'components.md',
    'DESIGN.md',
  ]);
  assert.deepEqual(artifactNames({}), [
    'tokens.css',
    'tokens.scss',
    'tokens.js',
    'tokens.d.ts',
    'theme.css',
    'components.md',
    'DESIGN.md',
  ]);
  assert.deepEqual(artifactNames({ visualizer: true }), [
    'tokens.css',
    'tokens.scss',
    'tokens.js',
    'tokens.d.ts',
    'theme.css',
    'components.md',
    'DESIGN.md',
    'visualizer.html',
  ]);
  assert.deepEqual(artifactNames({ format: 'css' }), [
    'tokens.css',
    'tokens.scss',
    'theme.css',
    'components.md',
    'DESIGN.md',
  ]);
  assert.deepEqual(artifactNames({ format: 'ts' }), ['tokens.js', 'tokens.d.ts']);
  assert.deepEqual(ARTIFACT_NAMES, [
    'tokens.css',
    'tokens.scss',
    'tokens.js',
    'tokens.d.ts',
    'theme.css',
    'components.md',
    'DESIGN.md',
    'visualizer.html',
  ]);
  assert.equal(ARTIFACT_NAMES.length, 8);
  assert.equal(ARTIFACTS.find((a) => a.name === 'visualizer.html')?.optional, true);
});

test('required and per-theme artifact names derive from the registry', () => {
  assert.deepEqual(REQUIRED_ARTIFACT_NAMES, [
    'tokens.css',
    'theme.css',
    'components.md',
    'DESIGN.md',
  ]);
  assert.deepEqual(perThemeArtifactNames('dark'), ['tokens.dark.css', 'theme.dark.css']);
});
