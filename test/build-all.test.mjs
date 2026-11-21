import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { planBuildPasses, runBuildAll } from '../scripts/build-all.mjs';

const VENDOR_FILES = [
  'basecoat.cdn.min.css',
  'basecoat.min.js',
  'sidebar.min.js',
  'tabs.min.js',
  'LICENSE.md',
];

/** Write a complete pinned Kami UI fixture with matching integrity bytes. */
function writeSharedUi(root) {
  const ui = join(root, 'src', 'shared', 'templates', 'kami-ui');
  const vendorDir = join(ui, 'vendor', 'basecoat-1.1.0');
  mkdirSync(vendorDir, { recursive: true });
  for (const rel of ['components.html', 'presentation.css', 'dom.js', 'CONTRACT.md']) {
    writeFileSync(join(ui, rel), `ui:${rel}\n`, 'utf8');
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
  return ui;
}

function makeRoot() {
  const root = mkdtempSync(join(tmpdir(), 'build-all-test-'));
  const skillsDir = join(root, 'src', 'skills');
  for (const skill of ['alpha', 'beta']) {
    mkdirSync(join(skillsDir, skill, 'scripts'), { recursive: true });
    writeFileSync(join(skillsDir, skill, 'SKILL.md'), `# ${skill}\n`, 'utf8');
    writeFileSync(join(skillsDir, skill, 'scripts', `${skill}.ts`), 'export {};\n');
  }
  mkdirSync(join(skillsDir, 'statik'), { recursive: true });
  writeFileSync(join(skillsDir, 'statik', 'SKILL.md'), '# statik\n');
  return { root, skillsDir };
}

test('planBuildPasses selects scripted and static skills', () => {
  const { root, skillsDir } = makeRoot();
  try {
    const full = planBuildPasses(skillsDir, []);
    assert.equal(full.wipe, true);
    assert.deepEqual(full.builtSkills, ['alpha', 'beta']);
    assert.deepEqual(full.staticSkills, ['statik']);

    const filtered = planBuildPasses(skillsDir, ['alpha']);
    assert.equal(filtered.wipe, false);
    assert.deepEqual(filtered.builtSkills, ['alpha']);
    assert.deepEqual(filtered.staticSkills, ['statik']);

    const staticOnly = planBuildPasses(skillsDir, ['statik']);
    assert.deepEqual(staticOnly.scriptEntries, []);
    assert.deepEqual(staticOnly.builtSkills, []);
    assert.deepEqual(staticOnly.staticSkills, ['statik']);
    assert.throws(() => planBuildPasses(skillsDir, ['nope']), /unknown skill: nope/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('runBuildAll stamps only built and synced skills', () => {
  const { root } = makeRoot();
  try {
    const passes = [];
    runBuildAll(['alpha'], {
      root,
      runVite: (pass) => {
        passes.push(pass);
        mkdirSync(dirname(pass.output), { recursive: true });
        writeFileSync(pass.output, 'export {};\n', 'utf8');
      },
    });
    assert.equal(passes.length, 1);
    assert.equal(passes[0].env.SKILL_ENTRY, 'alpha/scripts/alpha');
    assert.ok(
      typeof passes[0].env.SKILL_BUILD_DIR === 'string' && passes[0].env.SKILL_BUILD_DIR.length > 0,
    );
    assert.equal(passes[0].env.SKILL_EMPTY, undefined);
    assert.ok(existsSync(join(root, 'skills', 'alpha', 'SKILL.md')));
    assert.ok(!existsSync(join(root, 'skills', 'statik', 'SKILL.md')));
    assert.ok(!existsSync(join(root, 'skills', 'beta', 'SKILL.md')));
    assert.ok(
      existsSync(join(root, 'node_modules', '.cache', 'token-engine-builder', 'alpha.json')),
    );
    assert.ok(
      !existsSync(join(root, 'node_modules', '.cache', 'token-engine-builder', 'statik.json')),
    );
    assert.ok(
      !existsSync(join(root, 'node_modules', '.cache', 'token-engine-builder', 'beta.json')),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('runBuildAll stages shared UI into the site-plan scaffold snapshot', () => {
  const root = mkdtempSync(join(tmpdir(), 'build-all-ui-'));
  try {
    const skillsDir = join(root, 'src', 'skills');
    mkdirSync(join(skillsDir, 'kami-design-site-plan'), { recursive: true });
    writeFileSync(join(skillsDir, 'kami-design-site-plan', 'SKILL.md'), '# site-plan\n', 'utf8');
    writeSharedUi(root);
    runBuildAll([], { root, runVite: () => {} });
    assert.ok(
      existsSync(
        join(
          root,
          'skills',
          'kami-design-site-plan',
          'assets',
          'sitemap-review',
          'workspace',
          'ui',
          'components.html',
        ),
      ),
    );
    assert.ok(
      existsSync(join(root, 'skills', 'kami-design-site-plan', 'templates', 'kami-ui', 'dom.js')),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('runBuildAll refuses a scaffold snapshot with missing shared UI', () => {
  const root = mkdtempSync(join(tmpdir(), 'build-all-ui-missing-'));
  try {
    const skillsDir = join(root, 'src', 'skills');
    mkdirSync(join(skillsDir, 'kami-design-site-plan'), { recursive: true });
    writeFileSync(join(skillsDir, 'kami-design-site-plan', 'SKILL.md'), '# site-plan\n', 'utf8');
    const sharedUi = writeSharedUi(root);
    rmSync(join(sharedUi, 'dom.js'));
    assert.throws(
      () => runBuildAll([], { root, runVite: () => {} }),
      /missing staged shared UI resource/,
    );
    assert.ok(!existsSync(join(root, 'skills', 'kami-design-site-plan')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('runBuildAll packages the guide workspace-view script, assets and shared UI', () => {
  const root = mkdtempSync(join(tmpdir(), 'build-all-guide-'));
  try {
    const skillsDir = join(root, 'src', 'skills');
    const guide = join(skillsDir, 'kami-design-guide');
    mkdirSync(join(guide, 'scripts'), { recursive: true });
    writeFileSync(join(guide, 'SKILL.md'), '# guide\n', 'utf8');
    writeFileSync(join(guide, 'scripts', 'workspace-view.ts'), 'export {};\n', 'utf8');
    mkdirSync(join(guide, 'assets', 'workspace-explorer'), { recursive: true });
    writeFileSync(
      join(guide, 'assets', 'workspace-explorer', 'index.html'),
      '<!doctype html><html></html>\n',
      'utf8',
    );
    writeSharedUi(root);
    const passes = [];
    runBuildAll([], {
      root,
      runVite: (pass) => {
        passes.push(pass);
        mkdirSync(dirname(pass.output), { recursive: true });
        writeFileSync(pass.output, 'export {};\n', 'utf8');
      },
    });
    const staged = join(root, 'skills', 'kami-design-guide');
    assert.ok(existsSync(join(staged, 'scripts', 'workspace-view.mjs')));
    assert.ok(existsSync(join(staged, 'assets', 'workspace-explorer', 'index.html')));
    assert.ok(existsSync(join(staged, 'templates', 'kami-ui', 'components.html')));
    assert.ok(
      passes.some((pass) => pass.env.SKILL_ENTRY === 'kami-design-guide/scripts/workspace-view'),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
