import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import test, { after } from 'node:test';
import { canonicalize, isWithin } from '../src/shared/path-containment.ts';

const caseInsensitive = process.platform === 'win32' || process.platform === 'darwin';

test('isWithin covers equality, children, and sibling name prefixes', () => {
  const base = join(sep, 'x', 'a');
  assert.equal(isWithin(base, base), true);
  assert.equal(isWithin(join(base, 'child'), base), true);
  assert.equal(isWithin(join(sep, 'x', 'ab'), base), false);
});

test('isWithin folds case only on Windows and macOS', () => {
  const upper = join(sep, 'x', 'Dir');
  const lower = join(sep, 'x', 'dir');
  assert.equal(isWithin(upper, lower), caseInsensitive);
  assert.equal(isWithin(lower, upper), caseInsensitive);
});

test('canonicalize resolves through the deepest existing ancestor', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'path-contain-'));
  after(() => rmSync(dir, { recursive: true, force: true }));
  const real = join(dir, 'real');
  mkdirSync(real);
  const link = join(dir, 'link');
  try {
    symlinkSync(real, link, process.platform === 'win32' ? 'junction' : 'dir');
  } catch {
    t.skip('directory links are not permitted here');
    return;
  }
  assert.equal(
    canonicalize(join(link, 'missing', 'x')),
    join(realpathSync(real), 'missing', 'x'),
  );
});
