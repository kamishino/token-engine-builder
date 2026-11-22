import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, parse, sep } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { runWorkbench } from '../src/skills/kami-design-prototype/scripts/workbench.ts';
import { scaffoldWorkbench, WorkbenchScaffoldError } from '../src/workbench/workbench-scaffold.ts';

const repoRoot = process.cwd();
const loader = pathToFileURL(join(repoRoot, 'test', 'loader.mjs')).href;
const EXAMPLE_LINE = 'Example sources applied; run build before reviewing public/.';

const SCAFFOLD_FILES = [
  'index.html',
  'preview.html',
  'tsconfig.json',
  'components/main.js',
  'components/website.js',
  'components/color-tools.mjs',
  'styles/main.css',
  'styles/ui-bindings.css',
  'project/index.ts',
  'project/env.d.ts',
  'project/styles.css',
  'project/pages/foundation.html',
  'project/catalog/catalog.ts',
  'project/components/foundation-demo/foundation-demo.ts',
  'project/components/foundation-demo/foundation-demo.specimens.ts',
  'ui/components.html',
  'ui/presentation.css',
  'ui/dom.js',
  'ui/CONTRACT.md',
  'ui/vendor/basecoat-1.1.0/basecoat.cdn.min.css',
  'ui/vendor/basecoat-1.1.0/basecoat.min.js',
  'ui/vendor/basecoat-1.1.0/sidebar.min.js',
  'ui/vendor/basecoat-1.1.0/tabs.min.js',
  'ui/vendor/basecoat-1.1.0/LICENSE.md',
  'ui/vendor/basecoat-1.1.0/integrity.json',
  'tokens/sandbox/primitive.tokens.json',
  'tokens/sandbox/semantic.tokens.json',
  'tokens/sandbox/component.tokens.json',
  'tokens/sandbox/overrides/mobile.tokens.json',
  'tokens/shell/primitive.tokens.json',
  'tokens/shell/semantic.tokens.json',
  'tokens/shell/component.tokens.json',
  'tokens/shell/overrides/mobile.tokens.json',
];

function writeText(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

/** Build a minimal installed-skill fixture passing resource validation. */
function makeSkill() {
  const skillRoot = mkdtempSync(join(tmpdir(), 'workbench-scaffold-skill-'));
  for (const rel of SCAFFOLD_FILES) {
    writeText(skillRoot, `assets/scaffold/${rel}`, `scaffold:${rel}\n`);
  }
  const templates = {
    'assets/templates/index.html': '<!doctype html><html></html>\n',
    'assets/templates/preview.html': '<!doctype html><html></html>\n',
    'assets/templates/build/workbench.js': 'export {};\n',
    'assets/templates/build/workbench.css': 'body{}\n',
  };
  const files = [
    '.workbench-output.json',
    'build/workbench.css',
    'build/workbench.js',
    'index.html',
    'preview.html',
  ].sort();
  for (const [rel, content] of Object.entries(templates)) writeText(skillRoot, rel, content);
  writeText(
    skillRoot,
    'assets/templates/.workbench-output.json',
    `${JSON.stringify({ owner: 'prototype-workbench', files }, null, 2)}\n`,
  );
  writeText(skillRoot, 'assets/examples/booking/project/index.ts', 'booking project\n');
  writeText(
    skillRoot,
    'assets/examples/booking/project/styles.css',
    '@import "./components/booking/booking.css";\n',
  );
  writeText(
    skillRoot,
    'assets/examples/booking/project/pages/booking.html',
    '<template id="b"></template>\n',
  );
  writeText(
    skillRoot,
    'assets/examples/booking/project/components/booking/booking.ts',
    'booking component\n',
  );
  writeText(
    skillRoot,
    'assets/examples/booking/project/components/booking/booking.html',
    '<template id="f"></template>\n',
  );
  writeText(
    skillRoot,
    'assets/examples/booking/project/components/booking/booking.css',
    '/* booking */\n',
  );
  writeText(
    skillRoot,
    'assets/examples/booking/project/components/booking/booking.specimens.ts',
    'booking specimens\n',
  );
  writeText(skillRoot, 'assets/examples/booking/project/pages/booking-pages.ts', 'booking pages\n');
  writeText(skillRoot, 'assets/examples/booking/project/catalog/catalog.ts', 'booking catalog\n');
  writeText(
    skillRoot,
    'assets/examples/sample-library/project/components/sample-library/sample-library.specimens.ts',
    'library catalog specimens\n',
  );
  writeText(
    skillRoot,
    'assets/examples/sample-library/project/catalog/catalog.ts',
    'library catalog\n',
  );
  writeText(
    skillRoot,
    'assets/examples/electronics-store/project/components/storefront/storefront.specimens.ts',
    'store specimens\n',
  );
  writeText(
    skillRoot,
    'assets/examples/electronics-store/project/catalog/catalog.ts',
    'store catalog\n',
  );
  writeText(skillRoot, 'assets/examples/sample-library/project/index.ts', 'library project\n');
  writeText(skillRoot, 'assets/examples/sample-library/project/styles.css', '/* library */\n');
  writeText(
    skillRoot,
    'assets/examples/sample-library/project/components/sample-library/sample-specimens.ts',
    'library specimens\n',
  );
  writeText(skillRoot, 'assets/examples/electronics-store/project/index.ts', 'store project\n');
  writeText(skillRoot, 'assets/examples/electronics-store/project/styles.css', '/* store */\n');
  writeText(
    skillRoot,
    'assets/examples/electronics-store/project/components/site/site.ts',
    'store site\n',
  );
  writeText(
    skillRoot,
    'assets/examples/electronics-store/project/components/storefront/storefront.ts',
    'store renderers\n',
  );
  writeText(
    skillRoot,
    'assets/examples/electronics-store/project/components/storefront/storefront.css',
    '/* store */\n',
  );
  writeText(skillRoot, 'assets/examples/electronics-store/project/icons.ts', 'store icons\n');
  writeText(
    skillRoot,
    'assets/examples/electronics-store/project/icons-LICENSE.txt',
    'store icon licence\n',
  );
  writeText(skillRoot, 'assets/examples/electronics-store/project/workbench.json', '{}\n');
  writeText(skillRoot, 'assets/examples/electronics-store/website-plan.md', '# plan\n');
  return skillRoot;
}

/** Copy the real CLI + shared helpers into a temp tree so `skillRoot(import.meta.url)`
 *  resolves to the fixture skill, then spawn it as a real process. */
function makeCopiedCli(skillRoot) {
  const tree = mkdtempSync(join(tmpdir(), 'workbench-scaffold-cli-'));
  const sharedDest = join(tree, 'src', 'shared');
  const workbenchDest = join(tree, 'src', 'workbench');
  const scriptsDest = join(tree, 'src', 'skills', 'kami-design-prototype', 'scripts');
  cpSync(join(repoRoot, 'src', 'shared'), sharedDest, { recursive: true });
  cpSync(join(repoRoot, 'src', 'workbench'), workbenchDest, { recursive: true });
  cpSync(join(repoRoot, 'src', 'skills', 'kami-design-prototype', 'scripts'), scriptsDest, {
    recursive: true,
  });
  cpSync(
    join(skillRoot, 'assets'),
    join(tree, 'src', 'skills', 'kami-design-prototype', 'assets'),
    {
      recursive: true,
    },
  );
  // The copied tree lives outside the checkout; link the repo's installed
  // dependencies so the CLI's transitive imports resolve as they would
  // for an installed skill next to a toolchain.
  symlinkSync(join(repoRoot, 'node_modules'), join(tree, 'node_modules'), 'junction');
  return { tree, cli: join(scriptsDest, 'workbench.ts') };
}

function runCopiedCli(cli, args) {
  return spawnSync(
    process.execPath,
    ['--experimental-strip-types', '--import', loader, cli, 'scaffold', ...args],
    { encoding: 'utf8', cwd: repoRoot },
  );
}

function snapshotTree(dir, base = dir) {
  const out = new Map();
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const abs = join(current, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.isFile())
        out.set(abs.slice(base.length).split(sep).join('/'), readFileSync(abs));
    }
  };
  if (existsSync(dir)) walk(dir);
  return out;
}

function assertSnapshotEqual(before, after) {
  assert.deepEqual([...after.keys()].sort(), [...before.keys()].sort());
  for (const [rel, bytes] of before) assert.deepEqual(after.get(rel), bytes, rel);
}

function dirNames(dir) {
  return readdirSync(dir).sort();
}

test('base scaffold creates src/ + public/ with needsBuild=false', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  const dest = join(parent, 'ws');
  try {
    const result = scaffoldWorkbench({ root: dest, skillRoot });
    assert.equal(result.needsBuild, false);
    assert.equal(result.root, dest);
    assert.equal(result.sourceDir, join(dest, 'src'));
    assert.equal(result.publicDir, join(dest, 'public'));
    assert.equal(
      readFileSync(join(dest, 'src', 'components', 'main.js'), 'utf8'),
      'scaffold:components/main.js\n',
    );
    assert.equal(
      readFileSync(join(dest, 'src', 'tokens', 'shell', 'overrides', 'mobile.tokens.json'), 'utf8'),
      'scaffold:tokens/shell/overrides/mobile.tokens.json\n',
    );
    assert.equal(
      readFileSync(join(dest, 'public', 'index.html'), 'utf8'),
      '<!doctype html><html></html>\n',
    );
    assert.ok(existsSync(join(dest, 'public', 'build', 'workbench.js')));
    assert.ok(existsSync(join(dest, 'public', '.workbench-output.json')));
    assert.deepEqual(dirNames(parent), ['ws']);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('empty directory destination is treated like an absent one', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  const dest = join(parent, 'ws');
  mkdirSync(dest);
  try {
    const result = scaffoldWorkbench({ root: dest, skillRoot });
    assert.equal(result.needsBuild, false);
    assert.ok(existsSync(join(dest, 'src', 'index.html')));
    assert.ok(existsSync(join(dest, 'public', 'preview.html')));
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('example overlay applies onto src/ and sets needsBuild', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  const dest = join(parent, 'ws');
  try {
    const result = scaffoldWorkbench({ root: dest, skillRoot, example: 'booking' });
    assert.equal(result.needsBuild, true);
    assert.equal(
      readFileSync(join(dest, 'src', 'project', 'index.ts'), 'utf8'),
      'booking project\n',
    );
    assert.equal(
      readFileSync(join(dest, 'src', 'project', 'components', 'booking', 'booking.ts'), 'utf8'),
      'booking component\n',
    );
    assert.ok(!existsSync(join(dest, 'src', 'components', 'project.js')));
    assert.ok(!existsSync(join(dest, 'src', 'styles', 'project.css')));
    assert.equal(
      readFileSync(join(dest, 'src', 'components', 'main.js'), 'utf8'),
      'scaffold:components/main.js\n',
    );
    assert.equal(
      readFileSync(join(dest, 'public', 'index.html'), 'utf8'),
      '<!doctype html><html></html>\n',
    );
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('nonempty, file and symlink destinations are refused with byte-for-byte preservation', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  try {
    const nonempty = join(parent, 'nonempty');
    writeText(nonempty, 'keep.txt', 'keep me\n');
    const before = snapshotTree(nonempty);
    assert.throws(
      () => scaffoldWorkbench({ root: nonempty, skillRoot }),
      (error) => error instanceof WorkbenchScaffoldError && error.code === 3,
    );
    assertSnapshotEqual(before, snapshotTree(nonempty));

    const fileDest = join(parent, 'afile');
    writeText(parent, 'afile', 'i am a file\n');
    assert.throws(
      () => scaffoldWorkbench({ root: fileDest, skillRoot }),
      (error) => error instanceof WorkbenchScaffoldError && error.code === 3,
    );
    assert.equal(readFileSync(fileDest, 'utf8'), 'i am a file\n');

    let symlinked = false;
    try {
      symlinkSync(nonempty, join(parent, 'linkdest'), 'junction');
      symlinked = true;
    } catch {
      symlinked = false;
    }
    if (symlinked) {
      assert.throws(
        () => scaffoldWorkbench({ root: join(parent, 'linkdest'), skillRoot }),
        (error) => error instanceof WorkbenchScaffoldError && error.code === 3,
      );
      assertSnapshotEqual(before, snapshotTree(nonempty));
    }
    assert.deepEqual(
      dirNames(parent),
      ['afile', 'nonempty', ...(symlinked ? ['linkdest'] : [])].sort(),
    );
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('home, filesystem root and skill containment are refused with code 3', () => {
  const skillRoot = makeSkill();
  try {
    for (const root of [homedir(), parse(homedir()).root, join(skillRoot, 'ws')]) {
      assert.throws(
        () => scaffoldWorkbench({ root, skillRoot }),
        (error) => error instanceof WorkbenchScaffoldError && error.code === 3,
        root,
      );
    }
    assert.equal(existsSync(join(skillRoot, 'ws')), false);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
  }
});

test('empty root and unknown example are usage errors (2) creating nothing', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  try {
    assert.throws(
      () => scaffoldWorkbench({ root: '', skillRoot }),
      (error) => error instanceof WorkbenchScaffoldError && error.code === 2,
    );
    assert.throws(
      () => scaffoldWorkbench({ root: join(parent, 'ws'), skillRoot, example: 'nope' }),
      (error) => error instanceof WorkbenchScaffoldError && error.code === 2,
    );
    assert.deepEqual(dirNames(parent), []);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('missing templates or scaffold resources fail with code 1 and preserve the destination', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  const dest = join(parent, 'ws');
  try {
    rmSync(join(skillRoot, 'assets', 'templates'), { recursive: true, force: true });
    assert.throws(
      () => scaffoldWorkbench({ root: dest, skillRoot }),
      (error) =>
        error instanceof WorkbenchScaffoldError &&
        error.code === 1 &&
        error.message.includes(join(skillRoot, 'assets', 'templates')),
    );
    assert.equal(existsSync(dest), false);
    assert.deepEqual(dirNames(parent), []);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('incomplete copied skill (missing scaffold file) fails with code 1', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  const dest = join(parent, 'ws');
  try {
    rmSync(join(skillRoot, 'assets', 'scaffold', 'components', 'color-tools.mjs'));
    assert.throws(
      () => scaffoldWorkbench({ root: dest, skillRoot }),
      (error) =>
        error instanceof WorkbenchScaffoldError &&
        error.code === 1 &&
        error.message.includes(
          join(skillRoot, 'assets', 'scaffold', 'components', 'color-tools.mjs'),
        ),
    );
    assert.equal(existsSync(dest), false);
    assert.deepEqual(dirNames(parent), []);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('symlinked resource inside scaffold fails the copy with code 1', () => {
  const skillRoot = makeSkill();
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-'));
  const dest = join(parent, 'ws');
  try {
    symlinkSync(
      join(skillRoot, 'assets', 'scaffold', 'components', 'main.js'),
      join(skillRoot, 'assets', 'scaffold', 'components', 'evil.js'),
    );
    assert.throws(
      () => scaffoldWorkbench({ root: dest, skillRoot }),
      (error) => error instanceof WorkbenchScaffoldError && error.code === 1,
    );
    assert.equal(existsSync(dest), false);
    assert.deepEqual(dirNames(parent), []);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('CLI rejects malformed and valueless flags with code 2 and creates nothing', async () => {
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-cli-'));
  try {
    const dest = join(parent, 'ws');
    const cases = [
      ['scaffold'],
      ['scaffold', '--root'],
      ['scaffold', '--root', '--example', 'booking'],
      ['scaffold', '--root', dest, '--example'],
      ['scaffold', '--root', dest, '--unknown'],
      ['scaffold', '--root', dest, '--example', 'nope'],
      ['scaffold', '--root', dest, 'positional'],
    ];
    for (const argv of cases) {
      assert.equal(await runWorkbench(argv), 2, JSON.stringify(argv));
      assert.equal(existsSync(dest), false, JSON.stringify(argv));
    }
    assert.deepEqual(dirNames(parent), []);
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('CLI copied-skill success exits 0 and prints the example line only with an example', () => {
  const skillRoot = makeSkill();
  const { tree, cli } = makeCopiedCli(skillRoot);
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-run-'));
  try {
    const base = runCopiedCli(cli, ['--root', join(parent, 'base')]);
    assert.equal(base.status, 0, base.stderr);
    assert.ok(base.stdout.includes(join(parent, 'base')));
    assert.ok(!base.stdout.includes(EXAMPLE_LINE));
    assert.ok(existsSync(join(parent, 'base', 'src', 'index.html')));
    assert.ok(existsSync(join(parent, 'base', 'public', 'index.html')));

    const withExample = runCopiedCli(cli, ['--root', join(parent, 'ex'), '--example', 'booking']);
    assert.equal(withExample.status, 0, withExample.stderr);
    assert.ok(withExample.stdout.includes(EXAMPLE_LINE));
    assert.equal(
      readFileSync(join(parent, 'ex', 'src', 'project', 'index.ts'), 'utf8'),
      'booking project\n',
    );
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(tree, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});

test('CLI copied-skill refusal and resource failures exit 3 and 1 preserving trees', () => {
  const skillRoot = makeSkill();
  const { tree, cli } = makeCopiedCli(skillRoot);
  const parent = mkdtempSync(join(tmpdir(), 'workbench-scaffold-run-'));
  try {
    const occupied = join(parent, 'occupied');
    writeText(occupied, 'keep.txt', 'keep me\n');
    const before = snapshotTree(occupied);
    const refused = runCopiedCli(cli, ['--root', occupied]);
    assert.equal(refused.status, 3, refused.stderr);
    assertSnapshotEqual(before, snapshotTree(occupied));

    rmSync(join(tree, 'src', 'skills', 'kami-design-prototype', 'assets', 'templates'), {
      recursive: true,
      force: true,
    });
    const missing = runCopiedCli(cli, ['--root', join(parent, 'fresh')]);
    assert.equal(missing.status, 1, missing.stderr);
    assert.ok(
      missing.stderr.includes(
        join(tree, 'src', 'skills', 'kami-design-prototype', 'assets', 'templates'),
      ),
    );
    assert.equal(existsSync(join(parent, 'fresh')), false);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(tree, { recursive: true, force: true });
    rmSync(parent, { recursive: true, force: true });
  }
});
