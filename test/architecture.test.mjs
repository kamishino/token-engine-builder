import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

// Shared cores must stay free of CLI plumbing: no argv reads, no usage/parse
// calls, and no direct console writes (injected `log` defaults are allowed —
// `log = console.log` is an assignment, not a call).
// paths.ts is exempt from the argv check only: isMainModule() and
// invocationSkillRoot() legitimately read process.argv[1] to identify the
// process entry point for bundled skills.
const ARGV_EXEMPT = new Set(['paths.ts']);
const EXEMPT = new Set(['cli-flags.ts', 'cli-parse.ts']);

const sharedDir = fileURLToPath(new URL('../src/shared/', import.meta.url));
const sources = readdirSync(sharedDir)
  .filter((name) => name.endsWith('.ts'))
  .filter((name) => !EXEMPT.has(name));

const FORBIDDEN = [
  ['process.argv', new RegExp('process[.]argv')],
  ['usageText(', new RegExp('usageText[(]')],
  ['parseFlags(', new RegExp('parseFlags[(]')],
  ['console.log(', new RegExp('console[.]log[(]')],
  ['console.error(', new RegExp('console[.]error[(]')],
  ['console.warn(', new RegExp('console[.]warn[(]')],
];

test('src/shared modules contain no argv parsing, usage generation, or console calls', () => {
  for (const name of sources) {
    const source = readFileSync(join(sharedDir, name), 'utf8');
    for (const [label, pattern] of FORBIDDEN) {
      if (label === 'process.argv' && ARGV_EXEMPT.has(name)) continue;
      assert.equal(
        pattern.test(source),
        false,
        `src/shared/${name} contains forbidden ${label}`,
      );
    }
  }
});

// Size guard: oversized shared modules hide seams. When a file trips this,
// split it along a seam (flat, prefixed, like audit-*/compiler-*) — do not
// raise this number.
const MAX_SHARED_LINES = 900;

test('no src/shared module exceeds the size guard', () => {
  for (const name of sources) {
    const lines = readFileSync(join(sharedDir, name), 'utf8').split('\n').length;
    assert.ok(
      lines <= MAX_SHARED_LINES,
      `src/shared/${name} is ${lines} lines (>${MAX_SHARED_LINES}) — split it along a seam rather than raising the limit`,
    );
  }
});
