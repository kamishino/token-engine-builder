import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  computePackageHash,
  discoverScriptEntries,
  discoverSkillEntries,
  isSkillStale,
  listSkills,
  publishSkillPackages,
  readBuildStamp,
  syncSkillPackages,
  writeBuildStamp,
} from '../scripts/build-engine.mjs';

test('discoverScriptEntries discovers skills and scripts in a directory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'discover-scripts-'));
  try {
    const skillA = join(dir, 'skill-a', 'scripts');
    mkdirSync(skillA, { recursive: true });
    writeFileSync(join(skillA, 'run.ts'), 'export const a = 1;');
    const { scriptEntries, uniqueSkills } = discoverScriptEntries(dir);
    assert.equal(scriptEntries.length, 1);
    assert.deepEqual(uniqueSkills, ['skill-a']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('discoverSkillEntries delegates to discoverScriptEntries and returns record map', () => {
  const dir = mkdtempSync(join(tmpdir(), 'discover-skill-entries-'));
  try {
    const skillA = join(dir, 'skill-a', 'scripts');
    mkdirSync(skillA, { recursive: true });
    writeFileSync(join(skillA, 'run.ts'), 'export const a = 1;');
    const entries = discoverSkillEntries(dir);
    assert.ok('skill-a/scripts/run' in entries);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test('computePackageHash returns empty string on missing directory', () => {
  assert.equal(computePackageHash('nonexistent-dir'), '');
});

test('buildstamp writing, reading, and staleness detection round-trip cleanly', () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'build-engine-test-'));
  try {
    const skill = 'mock-skill';
    const distScriptsDir = join(rootDir, 'skills', skill, 'scripts');
    mkdirSync(distScriptsDir, { recursive: true });
    writeFileSync(join(distScriptsDir, 'script.mjs'), 'console.log("hello");', 'utf8');
    writeFileSync(join(rootDir, 'skills', skill, 'SKILL.md'), `# ${skill}\n`, 'utf8');

    const srcSkillDir = join(rootDir, 'src', 'skills', skill);
    mkdirSync(srcSkillDir, { recursive: true });
    writeFileSync(join(srcSkillDir, 'index.ts'), 'export const a = 1;', 'utf8');

    const sharedDir = join(rootDir, 'src', 'shared');
    mkdirSync(sharedDir, { recursive: true });
    writeFileSync(join(sharedDir, 'types.ts'), 'export type X = 1;', 'utf8');

    const stamp = writeBuildStamp(rootDir, skill);
    assert.equal(typeof stamp.builtAt, 'number');
    assert.ok(stamp.artifactHash.length === 64);

    const read = readBuildStamp(rootDir, skill);
    assert.deepEqual(read, stamp);

    // Freshness check: source not newer, bundle untouched
    const fresh = isSkillStale(skill, { root: rootDir });
    assert.equal(fresh, false);

    // Staleness on source modification:
    const future = new Date(stamp.builtAt + 5000);
    utimesSync(join(srcSkillDir, 'index.ts'), future, future);
    const staleSource = isSkillStale(skill, { root: rootDir });
    assert.equal(staleSource, true);

    // Reset source mtime back to past
    const past = new Date(stamp.builtAt - 5000);
    utimesSync(join(srcSkillDir, 'index.ts'), past, past);

    // Staleness on toolchain modification (build-engine.mjs):
    const scriptsDir = join(rootDir, 'scripts');
    mkdirSync(scriptsDir, { recursive: true });
    writeFileSync(join(scriptsDir, 'build-engine.mjs'), '// new code', 'utf8');
    utimesSync(join(scriptsDir, 'build-engine.mjs'), future, future);
    const staleToolchain = isSkillStale(skill, { root: rootDir });
    assert.equal(staleToolchain, true);
    rmSync(join(scriptsDir, 'build-engine.mjs'));

    // Staleness on bundle modification:
    writeFileSync(join(distScriptsDir, 'script.mjs'), 'console.log("tampered");', 'utf8');
    const staleBundle = isSkillStale(skill, { root: rootDir });
    assert.equal(staleBundle, true);
  } finally {
    rmSync(rootDir, { recursive: true, force: true });
  }
});

test('listSkills lists all directory names sorted', () => {
  const dir = mkdtempSync(join(tmpdir(), 'list-skills-test-'));
  try {
    mkdirSync(join(dir, 'beta'), { recursive: true });
    mkdirSync(join(dir, 'alpha'), { recursive: true });
    assert.deepEqual(listSkills(dir), ['alpha', 'beta']);
    assert.deepEqual(listSkills(join(dir, 'nonexistent')), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('syncSkillPackages copies selected SKILL.md and static directories to output', () => {
  const root = mkdtempSync(join(tmpdir(), 'sync-skills-test-'));
  try {
    const skillsDir = join(root, 'src', 'skills');
    const distDir = join(root, 'stage');
    mkdirSync(join(skillsDir, 'alpha', 'references'), { recursive: true });
    writeFileSync(join(skillsDir, 'alpha', 'SKILL.md'), '# alpha\n', 'utf8');
    writeFileSync(join(skillsDir, 'alpha', 'references', 'x.md'), 'ref x\n', 'utf8');

    syncSkillPackages(skillsDir, distDir, ['alpha']);
    assert.ok(existsSync(join(distDir, 'alpha', 'SKILL.md')));
    assert.ok(existsSync(join(distDir, 'alpha', 'references', 'x.md')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test('publishSkillPackages replaces selected packages, handles prune and deletion', () => {
  const root = mkdtempSync(join(tmpdir(), 'publish-test-'));
  try {
    const stageDir = join(root, 'stage');
    const outputDir = join(root, 'skills');

    mkdirSync(join(stageDir, 'alpha', 'scripts'), { recursive: true });
    mkdirSync(join(stageDir, 'alpha', 'references'), { recursive: true });
    writeFileSync(join(stageDir, 'alpha', 'SKILL.md'), '# alpha\n', 'utf8');
    writeFileSync(join(stageDir, 'alpha', 'scripts', 'run.mjs'), 'console.log("run");\n', 'utf8');
    writeFileSync(join(stageDir, 'alpha', 'references', 'guide.md'), '# guide\n', 'utf8');

    mkdirSync(join(stageDir, 'beta'), { recursive: true });
    writeFileSync(join(stageDir, 'beta', 'SKILL.md'), '# beta\n', 'utf8');

    publishSkillPackages(stageDir, outputDir, ['alpha', 'beta'], { prune: true });

    assert.ok(existsSync(join(outputDir, 'alpha', 'SKILL.md')));
    assert.ok(existsSync(join(outputDir, 'alpha', 'scripts', 'run.mjs')));
    assert.ok(existsSync(join(outputDir, 'alpha', 'references', 'guide.md')));
    assert.ok(existsSync(join(outputDir, 'beta', 'SKILL.md')));
    assert.ok(existsSync(join(outputDir, 'README.md')), 'must write skills/README.md');

    rmSync(join(stageDir, 'alpha', 'references', 'guide.md'));
    publishSkillPackages(stageDir, outputDir, ['alpha'], { prune: false });
    assert.ok(
      !existsSync(join(outputDir, 'alpha', 'references', 'guide.md')),
      'deleted file must disappear',
    );
    assert.ok(
      existsSync(join(outputDir, 'beta', 'SKILL.md')),
      'prune:false must keep sibling package',
    );

    publishSkillPackages(stageDir, outputDir, ['alpha'], { prune: true });
    assert.ok(!existsSync(join(outputDir, 'beta')), 'prune:true must remove unlisted skill');
    assert.ok(existsSync(join(outputDir, 'alpha', 'SKILL.md')), 'alpha must remain');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
