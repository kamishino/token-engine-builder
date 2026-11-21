import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import test from 'node:test';
import {
  assertSafeOutDir,
  checkAuditStamp,
  checkSpecBinding,
  computeTreeHash,
  decideWrite,
  sha256Hex,
  specInputHash,
  TOKENS_MANIFEST_NAME,
  writeAuditStamp,
} from '../src/shared/guard.ts';

test('sha256Hex computes deterministic hash', () => {
  assert.equal(
    sha256Hex('hello world'),
    'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
  );
});

const cleanReport = { status: 'clean', changed: [], missing: [], added: [] };
const tamperedReport = {
  status: 'tampered',
  changed: ['tokens.css'],
  missing: ['semantic/light.tokens.json'],
  added: [],
};

test('decideWrite writes when nothing exists', () => {
  const dir = mkdtempSync(join(tmpdir(), 'write-decision-'));
  try {
    assert.deepEqual(
      decideWrite({ paths: [join(dir, 'out.css')], tamper: tamperedReport, force: false }),
      { kind: 'write', replaces: false, dirty: false },
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('decideWrite refuses existing outputs without force', () => {
  const dir = mkdtempSync(join(tmpdir(), 'write-decision-'));
  try {
    const target = join(dir, 'out.css');
    writeFileSync(target, ':root {}', 'utf8');
    assert.deepEqual(decideWrite({ paths: [target], tamper: cleanReport, force: false }), {
      kind: 'refuse',
      replaces: true,
      reason: 'exists',
      changed: [],
      missing: [],
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('decideWrite names hand-edited files when provenance is dirty', () => {
  const dir = mkdtempSync(join(tmpdir(), 'write-decision-'));
  try {
    const target = join(dir, 'out.css');
    writeFileSync(target, ':root {}', 'utf8');
    assert.deepEqual(decideWrite({ paths: [target], tamper: tamperedReport, force: false }), {
      kind: 'refuse',
      replaces: true,
      reason: 'tampered',
      changed: ['tokens.css'],
      missing: ['semantic/light.tokens.json'],
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('decideWrite replaces with force and treats unreadable provenance as tampered', () => {
  const dir = mkdtempSync(join(tmpdir(), 'write-decision-'));
  try {
    const target = join(dir, 'out.css');
    writeFileSync(target, ':root {}', 'utf8');
    assert.deepEqual(decideWrite({ paths: [target], tamper: tamperedReport, force: true }), {
      kind: 'write',
      replaces: true,
      dirty: true,
    });
    assert.equal(
      decideWrite({
        paths: [target],
        tamper: { status: 'unreadable', changed: [], missing: [], added: [] },
        force: false,
      }).reason,
      'tampered',
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('assertSafeOutDir rejects cwd, ancestors of cwd, and home directory', () => {
  const cwd = process.cwd();
  assert.ok(assertSafeOutDir(cwd, cwd) !== null);
  assert.ok(assertSafeOutDir(join(cwd, '..'), cwd) !== null);
  assert.equal(assertSafeOutDir(join(tmpdir(), 'safe-test-dir'), cwd), null);
});

test('audit stamp write, check, and computeTreeHash cycle cleanly', () => {
  const dir = mkdtempSync(join(tmpdir(), 'guard-test-'));
  try {
    writeFileSync(join(dir, 'test.tokens.json'), '{"token":1}', 'utf8');
    assert.equal(checkAuditStamp(dir, { themes: [], minRatio: 4.5, minApca: 60 }), 'missing');

    const treeHashBefore = computeTreeHash(dir);
    assert.ok(treeHashBefore.length === 64);

    writeAuditStamp(dir, { minRatio: 4.5, minApca: 60, themes: ['light'] });
    assert.equal(checkAuditStamp(dir, { themes: [], minRatio: 4.5, minApca: 60 }), 'pass');
    assert.equal(checkAuditStamp(dir, { themes: ['light'], minRatio: 4.5, minApca: 60 }), 'pass');
    assert.equal(
      checkAuditStamp(dir, { themes: ['light', 'dark'], minRatio: 4.5, minApca: 60 }),
      'fail',
    );

    // Modifying tokens invalidates stamp
    writeFileSync(join(dir, 'test.tokens.json'), '{"token":2}', 'utf8');
    assert.equal(checkAuditStamp(dir, { themes: [], minRatio: 4.5, minApca: 60 }), 'stale');

    // Corrupt stamp is unreadable, not missing
    writeFileSync(join(dir, '.token-engine-audit.json'), 'not json', 'utf8');
    assert.equal(checkAuditStamp(dir, { themes: [], minRatio: 4.5, minApca: 60 }), 'unreadable');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('specInputHash ignores key order and whitespace', () => {
  const specA = {
    name: 'A',
    rampSteps: 11,
    palette: [{ role: 'primary', name: 'blue', anchor: { l: 0.5, c: 0.1, h: 200 } }],
  };
  const specB = {
    palette: [{ anchor: { h: 200, l: 0.5, c: 0.1 }, name: 'blue', role: 'primary' }],
    rampSteps: 11,
    name: 'A',
  };
  const specC = {
    name: 'A',
    rampSteps: 11,
    palette: [{ role: 'primary', name: 'blue', anchor: { l: 0.55, c: 0.1, h: 200 } }],
  };
  assert.equal(specInputHash(specA), specInputHash(specB));
  assert.notEqual(specInputHash(specA), specInputHash(specC));
});

test('checkSpecBinding classifies absent, match, mismatch, and unreadable', () => {
  const dir = mkdtempSync(join(tmpdir(), 'spec-binding-'));
  try {
    assert.equal(checkSpecBinding(dir, 'some-hash'), 'absent');

    const manifestPath = join(dir, TOKENS_MANIFEST_NAME);
    writeFileSync(
      manifestPath,
      JSON.stringify({
        version: 1,
        kind: 'tokens',
        generator: 'token-engine-builder',
        inputHash: 'hash-abc',
        files: {},
      }),
      'utf8',
    );
    assert.equal(checkSpecBinding(dir, 'hash-abc'), 'match');
    assert.equal(checkSpecBinding(dir, 'hash-xyz'), 'mismatch');

    writeFileSync(
      manifestPath,
      JSON.stringify({
        version: 1,
        kind: 'tokens',
        generator: 'token-engine-builder',
        inputHash: null,
        files: {},
      }),
      'utf8',
    );
    assert.equal(checkSpecBinding(dir, 'hash-abc'), 'absent');

    writeFileSync(manifestPath, 'corrupt json', 'utf8');
    assert.equal(checkSpecBinding(dir, 'hash-abc'), 'unreadable');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('audit stamp requires recorded floors to dominate the requested policy', () => {
  const dir = mkdtempSync(join(tmpdir(), 'guard-policy-'));
  try {
    writeFileSync(join(dir, 'test.tokens.json'), '{"token":1}', 'utf8');
    writeAuditStamp(dir, { minRatio: 7, minApca: 75, themes: ['light'] });

    assert.equal(checkAuditStamp(dir, { themes: ['light'], minRatio: 4.5, minApca: 60 }), 'pass');
    assert.equal(checkAuditStamp(dir, { themes: ['light'], minRatio: 7, minApca: 75 }), 'pass');
    assert.equal(checkAuditStamp(dir, { themes: ['light'], minRatio: 7, minApca: 80 }), 'fail');
    assert.equal(checkAuditStamp(dir, { themes: ['light'], minRatio: 8, minApca: 60 }), 'fail');
    assert.equal(checkAuditStamp(dir, { themes: ['dark'], minRatio: 4.5, minApca: 60 }), 'fail');

    assert.equal(
      checkAuditStamp(dir, {
        themes: ['light'],
        minRatio: 4.5,
        minApca: 60,
        knownTreeHash: computeTreeHash(dir),
      }),
      'pass',
    );
    assert.equal(
      checkAuditStamp(dir, {
        themes: ['light'],
        minRatio: 8,
        minApca: 60,
        knownTreeHash: computeTreeHash(dir),
      }),
      'fail',
    );

    // A stamp predating floor recording fails closed rather than guessing.
    writeFileSync(
      join(dir, '.token-engine-audit.json'),
      JSON.stringify({
        version: 2,
        pass: true,
        at: 1,
        treeHash: computeTreeHash(dir),
        themes: ['light'],
      }),
      'utf8',
    );
    assert.equal(checkAuditStamp(dir, { themes: ['light'], minRatio: 4.5, minApca: 60 }), 'fail');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('resolveAuditPolicy applies explicit precedence and rejects non-finite floors', async () => {
  const { DEFAULT_MIN_APCA, DEFAULT_MIN_RATIO, resolveAuditPolicy } =
    await import('../src/shared/audit-policy.ts');
  assert.equal(DEFAULT_MIN_RATIO, 4.5);
  assert.equal(DEFAULT_MIN_APCA, 60);
  assert.deepEqual(resolveAuditPolicy(), {
    minRatio: DEFAULT_MIN_RATIO,
    minApca: DEFAULT_MIN_APCA,
  });
  assert.deepEqual(resolveAuditPolicy({ spec: { targets: { minWcagRatio: 7 } } }), {
    minRatio: 7,
    minApca: 60,
  });
  assert.deepEqual(resolveAuditPolicy({ spec: { targets: { minWcagRatio: 7 } }, minRatio: 9 }), {
    minRatio: 9,
    minApca: 60,
  });
  assert.deepEqual(resolveAuditPolicy({ minApca: 75 }), { minRatio: 4.5, minApca: 75 });
  assert.throws(() => resolveAuditPolicy({ minRatio: Number.NaN }), /finite/);
  assert.throws(() => resolveAuditPolicy({ minApca: Number.POSITIVE_INFINITY }), /finite/);
});
