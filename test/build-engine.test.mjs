import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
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
  validateKamiVendor,
  writeBuildStamp,
} from '../scripts/build-engine.mjs';

const VENDOR_FILES = [
  'basecoat.cdn.min.css',
  'basecoat.min.js',
  'sidebar.min.js',
  'tabs.min.js',
  'LICENSE.md',
];

/** Write the pinned vendor fixture plus an integrity record over its bytes. */
function writeKamiUiFixture(kamiUi) {
  const vendorDir = join(kamiUi, 'vendor', 'basecoat-1.1.0');
  mkdirSync(vendorDir, { recursive: true });
  for (const rel of ['components.html', 'presentation.css', 'dom.js', 'CONTRACT.md']) {
    writeFileSync(join(kamiUi, rel), `ui:${rel}\n`, 'utf8');
  }
  const files = {};
  for (const name of VENDOR_FILES) {
    const abs = join(vendorDir, name);
    writeFileSync(abs, `ui:vendor/${name}\n`, 'utf8');
    const bytes = readFileSync(abs);
    files[name] = {
      url: `https://example.invalid/${name}`,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      bytes: bytes.length,
    };
  }
  writeFileSync(
    join(vendorDir, 'integrity.json'),
    JSON.stringify({ version: '1.1.0', files }, null, 2),
    'utf8',
  );
  return { vendorDir, files };
}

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

test('prototype freshness follows src/workbench without invalidating other skills', () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'build-engine-workbench-'));
  try {
    const skills = [
      'kami-design-guide',
      'kami-design-prototype',
      'kami-design-site-plan',
      'kami-design-token-setup',
      'kami-design-tokens',
    ];
    const sharedFile = join(rootDir, 'src', 'shared', 'types.ts');
    const workbenchFile = join(rootDir, 'src', 'workbench', 'workbench-grid.ts');
    mkdirSync(join(rootDir, 'src', 'shared'), { recursive: true });
    mkdirSync(join(rootDir, 'src', 'workbench'), { recursive: true });
    writeFileSync(sharedFile, 'export type X = 1;\n', 'utf8');
    writeFileSync(workbenchFile, 'export const grid = 1;\n', 'utf8');

    for (const skill of skills) {
      const packageRoot = join(rootDir, 'skills', skill);
      mkdirSync(join(packageRoot, 'scripts'), { recursive: true });
      writeFileSync(join(packageRoot, 'SKILL.md'), `# ${skill}\n`, 'utf8');
      writeFileSync(join(packageRoot, 'scripts', 'entry.mjs'), `// ${skill}\n`, 'utf8');
      const srcSkillDir = join(rootDir, 'src', 'skills', skill);
      mkdirSync(srcSkillDir, { recursive: true });
      writeFileSync(join(srcSkillDir, 'entry.ts'), `export const skill = '${skill}';\n`, 'utf8');
      writeBuildStamp(rootDir, skill);
    }

    const staleSkills = () => skills.filter((skill) => isSkillStale(skill, { root: rootDir }));
    assert.deepEqual(staleSkills(), []);

    const past = new Date(Date.now() - 60_000);
    const future = new Date(Date.now() + 60_000);

    // A prototype-only source edit invalidates exactly the prototype package.
    utimesSync(workbenchFile, future, future);
    assert.deepEqual(staleSkills(), ['kami-design-prototype']);

    utimesSync(workbenchFile, past, past);
    assert.deepEqual(staleSkills(), []);

    // A shared engine edit still invalidates every package.
    utimesSync(sharedFile, future, future);
    assert.deepEqual(staleSkills(), skills);
  } finally {
    rmSync(rootDir, { recursive: true, force: true });
  }
});

test('CLI freshness follows src/cli without invalidating non-CLI skills', () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'build-engine-cli-'));
  try {
    const skills = [
      'kami-design-guide',
      'kami-design-prototype',
      'kami-design-site-plan',
      'kami-design-token-setup',
      'kami-design-tokens',
    ];
    const sharedFile = join(rootDir, 'src', 'shared', 'types.ts');
    const cliFile = join(rootDir, 'src', 'cli', 'index.ts');
    mkdirSync(join(rootDir, 'src', 'shared'), { recursive: true });
    mkdirSync(join(rootDir, 'src', 'cli'), { recursive: true });
    writeFileSync(sharedFile, 'export type X = 1;\n', 'utf8');
    writeFileSync(cliFile, 'export const cli = 1;\n', 'utf8');

    for (const skill of skills) {
      const packageRoot = join(rootDir, 'skills', skill);
      mkdirSync(join(packageRoot, 'scripts'), { recursive: true });
      writeFileSync(join(packageRoot, 'SKILL.md'), `# ${skill}\n`, 'utf8');
      writeFileSync(join(packageRoot, 'scripts', 'entry.mjs'), `// ${skill}\n`, 'utf8');
      const srcSkillDir = join(rootDir, 'src', 'skills', skill);
      mkdirSync(srcSkillDir, { recursive: true });
      writeFileSync(join(srcSkillDir, 'entry.ts'), `export const skill = '${skill}';\n`, 'utf8');
      writeBuildStamp(rootDir, skill);
    }

    const staleSkills = () => skills.filter((skill) => isSkillStale(skill, { root: rootDir }));
    assert.deepEqual(staleSkills(), []);

    const past = new Date(Date.now() - 60_000);
    const future = new Date(Date.now() + 60_000);

    // A CLI adapter edit invalidates exactly the two token-engine skills.
    utimesSync(cliFile, future, future);
    assert.deepEqual(staleSkills(), ['kami-design-token-setup', 'kami-design-tokens']);

    utimesSync(cliFile, past, past);
    assert.deepEqual(staleSkills(), []);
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

test('syncSkillPackages ships shared UI and protocol to every skill that consumes it', () => {
  const root = mkdtempSync(join(tmpdir(), 'sync-ui-test-'));
  try {
    const skillsDir = join(root, 'src', 'skills');
    const distDir = join(root, 'stage');
    for (const skill of [
      'kami-design-site-plan',
      'kami-design-prototype',
      'kami-design-token-setup',
      'kami-design-guide',
      'kami-design-tokens',
    ]) {
      mkdirSync(join(skillsDir, skill), { recursive: true });
      writeFileSync(join(skillsDir, skill, 'SKILL.md'), `# ${skill}\n`, 'utf8');
    }
    const sharedTemplates = join(root, 'src', 'shared', 'templates');
    const kamiUi = join(sharedTemplates, 'kami-ui');
    writeKamiUiFixture(kamiUi);
    mkdirSync(join(sharedTemplates, 'design-workspace'), { recursive: true });
    writeFileSync(join(sharedTemplates, 'design-workspace', 'entry.md'), '# entry\n', 'utf8');
    writeFileSync(
      join(sharedTemplates, 'design-workspace', 'conventions.md'),
      '# conventions\n',
      'utf8',
    );
    mkdirSync(join(sharedTemplates, 'tokens'), { recursive: true });
    writeFileSync(join(sharedTemplates, 'tokens', 'seed.json'), '{}\n', 'utf8');

    syncSkillPackages(skillsDir, distDir, [
      'kami-design-site-plan',
      'kami-design-prototype',
      'kami-design-token-setup',
      'kami-design-guide',
      'kami-design-tokens',
    ]);
    for (const skill of [
      'kami-design-site-plan',
      'kami-design-prototype',
      'kami-design-token-setup',
      'kami-design-tokens',
      'kami-design-guide',
    ]) {
      assert.ok(existsSync(join(distDir, skill, 'templates', 'kami-ui', 'components.html')), skill);
    }
    assert.ok(
      existsSync(join(distDir, 'kami-design-guide', 'templates', 'design-workspace', 'entry.md')),
    );
    assert.ok(
      existsSync(
        join(distDir, 'kami-design-guide', 'templates', 'design-workspace', 'conventions.md'),
      ),
    );
    assert.ok(
      existsSync(
        join(
          distDir,
          'kami-design-site-plan',
          'templates',
          'kami-ui',
          'vendor',
          'basecoat-1.1.0',
          'integrity.json',
        ),
      ),
    );
    assert.deepEqual(
      validateKamiVendor(join(distDir, 'kami-design-site-plan', 'templates', 'kami-ui')),
      {
        vendorDir: join(
          distDir,
          'kami-design-site-plan',
          'templates',
          'kami-ui',
          'vendor',
          'basecoat-1.1.0',
        ),
        files: VENDOR_FILES,
      },
    );

    // A single corrupt byte must stop publication before any package is staged.
    const corrupted = mkdtempSync(join(tmpdir(), 'sync-ui-corrupt-'));
    try {
      const corruptRoot = join(corrupted, 'src');
      const corruptDist = join(corrupted, 'stage');
      for (const skill of ['kami-design-site-plan']) {
        mkdirSync(join(corruptRoot, 'skills', skill), { recursive: true });
        writeFileSync(join(corruptRoot, 'skills', skill, 'SKILL.md'), `# ${skill}\n`, 'utf8');
      }
      const corruptUi = join(corruptRoot, 'shared', 'templates', 'kami-ui');
      const corrupt = writeKamiUiFixture(corruptUi);
      writeFileSync(join(corrupt.vendorDir, 'basecoat.min.js'), 'ui:tampered\n', 'utf8');
      assert.throws(
        () =>
          syncSkillPackages(join(corruptRoot, 'skills'), corruptDist, ['kami-design-site-plan']),
        /hash mismatch|size mismatch/,
      );
      assert.equal(existsSync(join(corruptDist, 'kami-design-site-plan')), false);
      rmSync(join(corrupt.vendorDir, 'integrity.json'));
      assert.throws(
        () =>
          syncSkillPackages(join(corruptRoot, 'skills'), corruptDist, ['kami-design-site-plan']),
        /integrity unreadable/,
      );
    } finally {
      rmSync(corrupted, { recursive: true, force: true });
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
