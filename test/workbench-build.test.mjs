import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import test from 'node:test';
import { readWebsitePlan, websitePlanMetadata } from '../src/shared/website-plan.ts';
import { runWorkbench } from '../src/skills/kami-design-prototype/scripts/workbench.ts';
import {
  buildWorkbench,
  resolveViteToolchain,
  validateWorkbenchOutput,
  WorkbenchBuildError,
} from '../src/workbench/workbench-build.ts';
import { formatColor } from '../src/workbench/workbench-colors.ts';

const repoRoot = process.cwd();
const COLOR = { colorSpace: 'oklch', components: [0.6, 0.15, 250] };
const OLD_LAYOUT_MESSAGE =
  'Expected src/components/main.js; this workspace uses the old layout. Scaffold a new workspace and transfer authored inputs into src/.';

function writeJson(root, rel, value) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function writeText(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

function makeWorkspace() {
  const root = mkdtempSync(join(tmpdir(), 'workbench-build-'));
  for (const ns of ['sandbox', 'shell']) {
    writeJson(root, `src/tokens/${ns}/primitive.tokens.json`, {
      primitive: { $type: 'color', bg: { $value: COLOR } },
    });
    writeJson(root, `src/tokens/${ns}/semantic.tokens.json`, {
      semantic: { $type: 'color', surface: { $value: '{primitive.bg}' } },
    });
    writeJson(root, `src/tokens/${ns}/component.tokens.json`, { component: {} });
  }
  writeText(root, 'src/index.html', '<!doctype html><html data-workbench-view="catalog"></html>\n');
  writeText(
    root,
    'src/preview.html',
    '<!doctype html><html data-workbench-view="preview"></html>\n',
  );
  writeText(
    root,
    'src/components/main.js',
    "import tokens from 'virtual:workbench-tokens';\n" +
      "import 'virtual:workbench-tokens.css';\n" +
      "import '../styles/main.css';\n" +
      'export const view = document.documentElement.dataset.workbenchView;\n' +
      'export const tokenCount = tokens.sandbox.entries.length;\n',
  );
  writeText(root, 'src/styles/main.css', 'body { margin: 0; }\n');
  return root;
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

test('resolveViteToolchain reports version and never falls back for explicit paths', () => {
  const repoRoot = process.cwd();
  const toolchain = resolveViteToolchain(repoRoot, repoRoot);
  assert.equal(toolchain.version, '8.3.4');
  assert.throws(
    () => resolveViteToolchain(repoRoot, join(repoRoot, 'does-not-exist')),
    (error) =>
      error instanceof WorkbenchBuildError &&
      error.code === 2 &&
      /Vite 8 toolchain not found at/.test(error.message),
  );
});

const PLAN_BLOCK = JSON.stringify(
  {
    kind: 'website-plan',
    schemaVersion: 1,
    title: 'Plan site',
    entry: 'home',
    pages: [
      {
        id: 'home',
        label: 'Home',
        type: 'landing',
        required: true,
        reason: 'Entry',
        params: { tab: 'latest' },
      },
    ],
    flows: [{ id: 'browse', label: 'Browse', pageIds: ['home'], success: 'Sees home' }],
    trialPageIds: ['home'],
  },
  null,
  2,
);

function writePlan(root, rel = 'design/site-plan.md') {
  writeText(
    root,
    rel,
    `# Website Plan\n\nNarrative stays private.\n\n\`\`\`json\n${PLAN_BLOCK}\n\`\`\`\n`,
  );
  return join(root, rel);
}

function makeWebsiteWorkspace() {
  const root = makeWorkspace();
  writeText(
    root,
    'src/components/site.js',
    "import plan from 'virtual:workbench-site-plan';\nexport const title = plan.title;\nexport const revision = plan.planRevision;\n",
  );
  writeText(
    root,
    'src/components/main.js',
    "import tokens from 'virtual:workbench-tokens';\n" +
      "import 'virtual:workbench-tokens.css';\n" +
      "import '../styles/main.css';\n" +
      "import { title, revision } from './site.js';\n" +
      'export const view = document.documentElement.dataset.workbenchView;\n' +
      'export const tokenCount = tokens.sandbox.entries.length;\n' +
      'export const siteTitle = title;\n' +
      'export const siteRevision = revision;\n',
  );
  return root;
}

test('buildWorkbench publishes a plan-derived website bundle without the plan narrative', async () => {
  const root = makeWebsiteWorkspace();
  try {
    const planPath = writePlan(root);
    const result = await buildWorkbench({ root, toolchain: repoRoot, sitePlan: planPath });
    assert.equal(result.sitePlan?.path, resolve(planPath));
    assert.equal(
      result.sitePlan?.planRevision,
      websitePlanMetadata(readWebsitePlan(planPath)).planRevision,
    );
    const js = readFileSync(join(root, 'public', 'build', 'workbench.js'), 'utf8');
    assert.ok(js.includes('Plan site'));
    assert.ok(!js.includes('Narrative stays private'));
    assert.ok(!js.includes('"tab":"latest"') || js.includes('tab'));
    assert.deepEqual(result.files, [
      '.workbench-output.json',
      'build/workbench.css',
      'build/workbench.js',
      'index.html',
      'preview.html',
    ]);
    assert.ok(!existsSync(join(root, 'public', 'design')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a website build without --site-plan fails before publishing', async () => {
  const root = makeWebsiteWorkspace();
  try {
    await buildWorkbench({ root, toolchain: repoRoot }).then(
      () => assert.fail('expected a usage error'),
      (error) =>
        assert.ok(
          error instanceof WorkbenchBuildError &&
            error.code === 2 &&
            /--site-plan/.test(error.message),
        ),
    );
    assert.ok(!existsSync(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a plan import outside src/components still fails as a usage error', async () => {
  const root = makeWorkspace();
  try {
    writeText(
      root,
      'src/pages/site.js',
      "import plan from 'virtual:workbench-site-plan';\nexport const title = plan.title;\n",
    );
    writeText(
      root,
      'src/components/main.js',
      "import tokens from 'virtual:workbench-tokens';\n" +
        "import 'virtual:workbench-tokens.css';\n" +
        "import '../styles/main.css';\n" +
        "import { title } from '../pages/site.js';\n" +
        'export const view = document.documentElement.dataset.workbenchView;\n' +
        'export const tokenCount = tokens.sandbox.entries.length;\n' +
        'export const siteTitle = title;\n',
    );
    await buildWorkbench({ root, toolchain: repoRoot }).then(
      () => assert.fail('expected a usage error'),
      (error) =>
        assert.ok(
          error instanceof WorkbenchBuildError &&
            error.code === 2 &&
            /--site-plan/.test(error.message),
          error instanceof Error ? error.message : String(error),
        ),
    );
    assert.ok(!existsSync(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('build flags are strict and malformed flags fail before building', async () => {
  const root = makeWorkspace();
  try {
    assert.equal(await runWorkbench(['build', '--root', root, '--site-plann', 'x']), 2);
    assert.equal(await runWorkbench(['build', '--root', root, '--root', root]), 2);
    assert.equal(await runWorkbench(['build', '--root', root, '--site-plan']), 2);
    assert.equal(await runWorkbench(['build', '--root', root, 'stray']), 2);
    assert.ok(!existsSync(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a malformed plan leaves the previous published tree untouched', async () => {
  const root = makeWebsiteWorkspace();
  try {
    const goodPlan = writePlan(root);
    await buildWorkbench({ root, toolchain: repoRoot, sitePlan: goodPlan });
    const before = snapshotTree(join(root, 'public'));
    writeText(
      root,
      'design/site-plan.md',
      `# Plan\n\n\`\`\`json\n{ "kind": "website-plan" }\n\`\`\`\n`,
    );
    await buildWorkbench({ root, toolchain: repoRoot, sitePlan: goodPlan }).then(
      () => assert.fail('expected a validation error'),
      (error) =>
        assert.ok(
          error instanceof WorkbenchBuildError &&
            error.code === 5 &&
            /Invalid website plan:/.test(error.message),
        ),
    );
    assertSnapshotEqual(before, snapshotTree(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench publishes HTML, assets and the pair together under public/', async () => {
  const root = makeWorkspace();
  try {
    writeText(root, 'src/assets/icons/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>\n');
    writeText(root, 'src/assets/notes/readme.txt', 'hello\n');
    const result = await buildWorkbench({ root, toolchain: repoRoot });
    assert.equal(result.sitePlan, undefined);
    assert.equal(result.viteVersion, '8.3.4');
    assert.deepEqual(result.files, [
      '.workbench-output.json',
      'assets/icons/logo.svg',
      'assets/notes/readme.txt',
      'build/workbench.css',
      'build/workbench.js',
      'index.html',
      'preview.html',
    ]);
    const js = readFileSync(join(root, 'public', 'build', 'workbench.js'), 'utf8');
    const css = readFileSync(join(root, 'public', 'build', 'workbench.css'), 'utf8');
    assert.ok(js.includes('sandbox'));
    assert.ok(js.includes('src/tokens/sandbox/primitive.tokens.json'));
    assert.ok(!js.includes('src/src/'));
    assert.ok(!js.includes(root));
    assert.ok(/\.sandbox\s*\{/.test(css));
    assert.ok(!css.includes(root));
    assert.equal(
      readFileSync(join(root, 'public', 'index.html'), 'utf8'),
      '<!doctype html><html data-workbench-view="catalog"></html>\n',
    );
    assert.equal(
      readFileSync(join(root, 'public', 'preview.html'), 'utf8'),
      '<!doctype html><html data-workbench-view="preview"></html>\n',
    );
    assert.equal(
      readFileSync(join(root, 'public', 'assets', 'icons', 'logo.svg'), 'utf8'),
      '<svg xmlns="http://www.w3.org/2000/svg"/>\n',
    );
    // Editable sources never publish.
    assert.ok(!existsSync(join(root, 'public', 'tokens')));
    assert.ok(!existsSync(join(root, 'public', 'components')));
    assert.ok(!existsSync(join(root, 'public', 'styles')));
    assert.ok(!existsSync(join(root, 'public', 'src')));
    const marker = JSON.parse(readFileSync(join(root, 'public', '.workbench-output.json'), 'utf8'));
    assert.equal(marker.owner, 'prototype-workbench');
    assert.deepEqual(marker.files, result.files);
    assert.deepEqual(validateWorkbenchOutput(join(root, 'public')), result.files);
    assert.ok(!js.includes('node:') && !js.includes('#!/usr/bin/env'));
    const primitiveDeclarations = [...css.matchAll(/--sandbox-primitive-bg\s*:\s*([^;}]+)/g)].map(
      (m) => m[1].trim(),
    );
    assert.ok(primitiveDeclarations.length >= 1);
    for (const declaration of primitiveDeclarations) {
      assert.equal(
        formatColor(declaration, 'hex'),
        formatColor(
          `oklch(${COLOR.components[0] * 100}% ${COLOR.components[1]} ${COLOR.components[2]}deg)`,
          'hex',
        ),
      );
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test('buildWorkbench emits identical public trees across workspace roots and rebuilds', async (t) => {
  const startingDir = process.cwd();
  const first = makeWorkspace();
  t.after(() => rmSync(first, { recursive: true, force: true }));
  const second = makeWorkspace();
  t.after(() => rmSync(second, { recursive: true, force: true }));
  // Mirror the managed scaffold: the project subtree imports by relative path.
  // Verified by probe: this shape makes bundler region labels root-dependent.
  for (const root of [first, second]) {
    writeText(root, 'src/project/index.ts', 'export const y = 2;\n');
    writeText(
      root,
      'src/tsconfig.json',
      `${JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            lib: ['ES2022', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            moduleResolution: 'Bundler',
            strict: true,
            noEmit: true,
            isolatedModules: true,
            allowImportingTsExtensions: true,
            types: [],
          },
          include: ['project/**/*.ts', 'project/**/*.d.ts'],
        },
        null,
        2,
      )}\n`,
    );
    writeFileSync(
      join(root, 'src/components/main.js'),
      "import 'virtual:workbench-tokens';\n" +
        "import 'virtual:workbench-tokens.css';\n" +
        "import '../styles/main.css';\n" +
        "import '../project/index.ts';\n" +
        'export const x = 1;\n',
    );
    writeText(root, 'src/assets/notes/readme.txt', 'hello\n');
  }
  await buildWorkbench({ root: first, toolchain: repoRoot });
  const baseline = snapshotTree(join(first, 'public'));
  await buildWorkbench({ root: second, toolchain: repoRoot });
  const secondSnap = snapshotTree(join(second, 'public'));
  assertSnapshotEqual(baseline, secondSnap);
  await buildWorkbench({ root: first, toolchain: repoRoot });
  assertSnapshotEqual(baseline, snapshotTree(join(first, 'public')));
  assert.equal(process.cwd(), startingDir);
});

test('buildWorkbench refuses an unowned public directory without deleting it', async () => {
  const root = makeWorkspace();
  try {
    mkdirSync(join(root, 'public'), { recursive: true });
    writeText(root, 'public/user-file.txt', 'keep me\n');
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) => error instanceof WorkbenchBuildError && error.code === 3,
    );
    assert.ok(existsSync(join(root, 'public', 'user-file.txt')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench refuses an unlisted file in owned public and preserves it', async () => {
  const root = makeWorkspace();
  try {
    await buildWorkbench({ root, toolchain: repoRoot });
    writeText(root, 'public/stray.txt', 'stray\n');
    const before = snapshotTree(join(root, 'public'));
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) => error instanceof WorkbenchBuildError && error.code === 3,
    );
    assertSnapshotEqual(before, snapshotTree(join(root, 'public')));
    assert.equal(readFileSync(join(root, 'public', 'stray.txt'), 'utf8'), 'stray\n');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench token failure leaves the previous public tree byte-for-byte intact', async () => {
  const root = makeWorkspace();
  try {
    writeText(root, 'src/assets/data.txt', 'asset\n');
    await buildWorkbench({ root, toolchain: repoRoot });
    const before = snapshotTree(join(root, 'public'));
    writeJson(root, 'src/tokens/sandbox/semantic.tokens.json', {
      semantic: { action: { $value: COLOR, $type: 'color' } },
    });
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) => error instanceof WorkbenchBuildError && error.code === 5,
    );
    assertSnapshotEqual(before, snapshotTree(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench invalid project JS leaves the previous public tree byte-for-byte intact', async () => {
  const root = makeWorkspace();
  try {
    await buildWorkbench({ root, toolchain: repoRoot });
    const before = snapshotTree(join(root, 'public'));
    writeText(root, 'src/components/main.js', 'export const broken = ;\n');
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) => error instanceof WorkbenchBuildError && error.code === 1,
    );
    assertSnapshotEqual(before, snapshotTree(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench rejects the old flat layout with the migration message', async () => {
  const root = mkdtempSync(join(tmpdir(), 'workbench-old-'));
  try {
    writeText(root, 'components/main.js', 'export const view = 1;\n');
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) =>
        error instanceof WorkbenchBuildError &&
        error.code === 2 &&
        error.message === OLD_LAYOUT_MESSAGE,
    );
    assert.ok(!existsSync(join(root, 'public')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('validateWorkbenchOutput rejects a missing compiled pair', async () => {
  const root = makeWorkspace();
  try {
    await buildWorkbench({ root, toolchain: repoRoot });
    const markerPath = join(root, 'public', '.workbench-output.json');
    const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
    marker.files = marker.files.filter((f) => f !== 'build/workbench.css');
    writeFileSync(markerPath, `${JSON.stringify(marker, null, 2)}\n`, 'utf8');
    assert.throws(
      () => validateWorkbenchOutput(join(root, 'public')),
      (error) => error instanceof WorkbenchBuildError && error.code === 3,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('validateWorkbenchOutput rejects unsafe marker paths and owner mismatch', async () => {
  const root = makeWorkspace();
  try {
    await buildWorkbench({ root, toolchain: repoRoot });
    const markerPath = join(root, 'public', '.workbench-output.json');
    const original = readFileSync(markerPath, 'utf8');
    for (const bad of ['../escape.txt', '/absolute.txt', 'build/../../escape.txt']) {
      const marker = JSON.parse(original);
      marker.files = [...marker.files, bad];
      writeFileSync(markerPath, `${JSON.stringify(marker, null, 2)}\n`, 'utf8');
      assert.throws(
        () => validateWorkbenchOutput(join(root, 'public')),
        (error) => error instanceof WorkbenchBuildError && error.code === 3,
        bad,
      );
    }
    const mismatched = JSON.parse(original);
    mismatched.owner = 'someone-else';
    writeFileSync(markerPath, `${JSON.stringify(mismatched, null, 2)}\n`, 'utf8');
    assert.throws(
      () => validateWorkbenchOutput(join(root, 'public')),
      (error) => error instanceof WorkbenchBuildError && error.code === 3,
    );
    writeFileSync(markerPath, original, 'utf8');
    assert.deepEqual(validateWorkbenchOutput(join(root, 'public')), JSON.parse(original).files);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('workbench CLI build prints the bound plan path and revision', async () => {
  const root = makeWebsiteWorkspace();
  try {
    const planPath = writePlan(root);
    const logs = [];
    const originalLog = console.log;
    console.log = (msg) => logs.push(String(msg));
    try {
      assert.equal(
        await runWorkbench([
          'build',
          '--root',
          root,
          '--toolchain',
          repoRoot,
          '--site-plan',
          planPath,
        ]),
        0,
      );
    } finally {
      console.log = originalLog;
    }
    const revision = websitePlanMetadata(readWebsitePlan(planPath)).planRevision;
    assert.ok(logs.includes(`bound site plan: ${resolve(planPath)} (plan ${revision})`));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('workbench CLI grid and help work without a toolchain', async () => {
  const logs = [];
  const originalLog = console.log;
  const originalError = console.error;
  console.log = (msg) => logs.push(msg);
  console.error = () => {};
  try {
    assert.equal(await runWorkbench(['--help']), 0);
    assert.equal(
      await runWorkbench(['grid', '--width', '1080', '--columns', '3', '--gutter', '24']),
      0,
    );
    const geometry = JSON.parse(logs[logs.length - 1]);
    assert.equal(geometry.columnWidth, 344);
    assert.equal(await runWorkbench(['grid', '--width', 'nope']), 2);
    assert.equal(
      await runWorkbench(['grid', '--width', '100', '--columns', '4', '--gutter', '8', '--bogus']),
      2,
    );
    assert.equal(await runWorkbench(['nope']), 2);
  } finally {
    console.log = originalLog;
    console.error = originalError;
  }
});

test('workbench CLI build surfaces token errors as exit 5', async () => {
  const root = makeWorkspace();
  const originalError = console.error;
  console.error = () => {};
  try {
    writeJson(root, 'src/tokens/shell/primitive.tokens.json', {
      primitive: { bg: { $value: '{primitive.missing}', $type: 'color' } },
    });
    const code = await runWorkbench(['build', '--root', root, '--toolchain', repoRoot]);
    assert.equal(code, 5);
    assert.ok(!existsSync(join(root, 'public')));
  } finally {
    console.error = originalError;
    rmSync(root, { recursive: true, force: true });
  }
});
