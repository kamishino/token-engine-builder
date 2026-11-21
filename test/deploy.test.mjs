import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { planDeploy, runLink } from '../scripts/link-skills.mjs';

test('runLink --help completes cleanly', () => {
  const code = runLink(['--help']);
  assert.equal(code, 0);
});

test('runLink rejects unknown flags with code 2', () => {
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal(runLink(['--bogus']), 2);
  } finally {
    console.error = originalError;
  }
});

test('runLink --unlink in temp directory executes cleanly without error', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'deploy-test-'));
  try {
    const code = runLink(['--unlink', '--dir', tempDir]);
    assert.equal(code, 0);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('planDeploy places absent skills in the selected mode', () => {
  assert.deepEqual(planDeploy({ skills: ['a'], existing: { a: 'absent' } }), [
    { kind: 'place', skill: 'a', mode: 'link' },
  ]);
  assert.deepEqual(planDeploy({ skills: ['a'], existing: { a: 'absent' }, copy: true }), [
    { kind: 'place', skill: 'a', mode: 'copy' },
  ]);
});

test('planDeploy replaces an owned link', () => {
  assert.deepEqual(planDeploy({ skills: ['a'], existing: { a: 'link' } }), [
    { kind: 'remove-link', skill: 'a' },
    { kind: 'place', skill: 'a', mode: 'link' },
  ]);
});

test('planDeploy skips a real directory in link mode', () => {
  assert.deepEqual(planDeploy({ skills: ['a'], existing: { a: 'directory' } }), [
    { kind: 'skip', skill: 'a' },
  ]);
});

test('planDeploy refuses a real directory without --force and stops', () => {
  assert.deepEqual(
    planDeploy({ skills: ['a', 'b'], existing: { a: 'directory', b: 'absent' }, copy: true }),
    [{ kind: 'refuse', skill: 'a' }],
  );
});

test('planDeploy deletes a real directory with --copy --force', () => {
  assert.deepEqual(
    planDeploy({
      skills: ['a'],
      existing: { a: 'directory' },
      copy: true,
      force: true,
    }),
    [
      { kind: 'remove-directory', skill: 'a' },
      { kind: 'place', skill: 'a', mode: 'copy' },
    ],
  );
});

test('planDeploy prunes only non-skill candidates', () => {
  assert.deepEqual(
    planDeploy({
      skills: ['a'],
      existing: { a: 'absent' },
      pruneCandidates: ['a', 'dead'],
    }),
    [
      { kind: 'place', skill: 'a', mode: 'link' },
      { kind: 'prune', skill: 'dead' },
    ],
  );
  assert.deepEqual(
    planDeploy({
      skills: ['a'],
      existing: { a: 'absent' },
      prune: false,
      pruneCandidates: ['dead'],
    }),
    [{ kind: 'place', skill: 'a', mode: 'link' }],
  );
});

test('runLink places canonical packages and prunes a legacy owned link', () => {
  const root = mkdtempSync(join(tmpdir(), 'deploy-link-test-'));
  const targetDir = mkdtempSync(join(tmpdir(), 'deploy-target-'));
  try {
    mkdirSync(join(root, 'scripts'), { recursive: true });
    writeFileSync(join(root, 'scripts', 'build-all.mjs'), 'process.exit(0);\n', 'utf8');
    const srcSkills = join(root, 'src', 'skills');
    const outSkills = join(root, 'skills');
    for (const skill of ['alpha', 'beta']) {
      mkdirSync(join(srcSkills, skill), { recursive: true });
      writeFileSync(join(srcSkills, skill, 'SKILL.md'), `# ${skill}\n`, 'utf8');
      mkdirSync(join(outSkills, skill), { recursive: true });
      writeFileSync(join(outSkills, skill, 'SKILL.md'), `# ${skill}\n`, 'utf8');
    }
    mkdirSync(join(root, 'dist', 'dead'), { recursive: true });
    symlinkSync(join(root, 'dist', 'dead'), join(targetDir, 'dead'), 'junction');
    symlinkSync(join(root, 'skills', 'alpha'), join(targetDir, 'alpha'), 'junction');
    const otherDir = mkdtempSync(join(tmpdir(), 'deploy-foreign-'));
    writeFileSync(join(otherDir, 'SKILL.md'), '# foreign\n', 'utf8');
    symlinkSync(otherDir, join(targetDir, 'foreign'), 'junction');

    const code = runLink(['--dir', targetDir], { root });
    assert.equal(code, 0);
    assert.equal(readlinkSync(join(targetDir, 'alpha')), join(root, 'skills', 'alpha'));
    assert.equal(readlinkSync(join(targetDir, 'beta')), join(root, 'skills', 'beta'));
    assert.ok(!existsSync(join(targetDir, 'dead')), 'legacy owned link must prune');
    assert.equal(readlinkSync(join(targetDir, 'foreign')), otherDir, 'foreign link untouched');
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(targetDir, { recursive: true, force: true });
  }
});
