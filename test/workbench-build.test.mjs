import assert from 'node:assert/strict';
/* global process, console */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { WorkbenchBuildError, buildWorkbench, resolveViteToolchain } from '../src/shared/workbench-build.ts';
import { runWorkbench } from '../src/skills/prototype-workbench/scripts/workbench.ts';

const repoRoot = process.cwd();
const COLOR = { colorSpace: 'oklch', components: [0.6, 0.15, 250] };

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
    writeJson(root, `tokens/${ns}/primitive.tokens.json`, {
      primitive: { $type: 'color', bg: { $value: COLOR } },
    });
    writeJson(root, `tokens/${ns}/semantic.tokens.json`, {
      semantic: { $type: 'color', surface: { $value: '{primitive.bg}' } },
    });
    writeJson(root, `tokens/${ns}/component.tokens.json`, { component: {} });
  }
  writeText(root, 'index.html', '<!doctype html><html data-workbench-view="catalog"></html>\n');
  writeText(root, 'preview.html', '<!doctype html><html data-workbench-view="preview"></html>\n');
  writeText(
    root,
    'components/main.js',
    "import tokens from 'virtual:workbench-tokens';\n" +
      "import 'virtual:workbench-tokens.css';\n" +
      "import '../styles/main.css';\n" +
      'export const view = document.documentElement.dataset.workbenchView;\n' +
      'export const tokenCount = tokens.sandbox.entries.length;\n',
  );
  writeText(root, 'styles/main.css', 'body { margin: 0; }\n');
  return root;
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

test('buildWorkbench publishes the owned pair with marker and virtual tokens', async () => {
  const root = makeWorkspace();
  try {
    const result = await buildWorkbench({ root, toolchain: repoRoot });
    assert.equal(result.viteVersion, '8.3.4');
    assert.deepEqual(result.files, ['workbench.js', 'workbench.css', '.workbench-output.json']);
    const js = readFileSync(join(root, 'build', 'workbench.js'), 'utf8');
    const css = readFileSync(join(root, 'build', 'workbench.css'), 'utf8');
    assert.ok(js.includes('sandbox'));
    assert.ok(!js.includes(root));
    assert.ok(/\.sandbox\s*\{/.test(css));
    assert.ok(!css.includes(root));
    const marker = JSON.parse(readFileSync(join(root, 'build', '.workbench-output.json'), 'utf8'));
    assert.equal(marker.owner, 'prototype-workbench');
    assert.deepEqual(marker.files, ['workbench.js', 'workbench.css', '.workbench-output.json']);
    assert.ok(!js.includes('node:') && !js.includes('#!/usr/bin/env'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench refuses an unowned build directory without deleting it', async () => {
  const root = makeWorkspace();
  try {
    mkdirSync(join(root, 'build'), { recursive: true });
    writeText(root, 'build/user-file.txt', 'keep me\n');
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) =>
        error instanceof WorkbenchBuildError &&
        error.code === 3 &&
        /not owned/.test(error.message),
    );
    assert.ok(existsSync(join(root, 'build', 'user-file.txt')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench token failure leaves the previous pair byte-for-byte intact', async () => {
  const root = makeWorkspace();
  try {
    await buildWorkbench({ root, toolchain: repoRoot });
    const beforeJs = readFileSync(join(root, 'build', 'workbench.js'));
    const beforeCss = readFileSync(join(root, 'build', 'workbench.css'));
    writeJson(root, 'tokens/sandbox/semantic.tokens.json', {
      semantic: { action: { $value: COLOR, $type: 'color' } },
    });
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) => error instanceof WorkbenchBuildError && error.code === 5,
    );
    assert.deepEqual(readFileSync(join(root, 'build', 'workbench.js')), beforeJs);
    assert.deepEqual(readFileSync(join(root, 'build', 'workbench.css')), beforeCss);
    assert.ok(!existsSync(join(root, '.workbench-tmp-placeholder')));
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
    assert.equal(await runWorkbench(['grid', '--width', '1080', '--columns', '3', '--gutter', '24']), 0);
    const geometry = JSON.parse(logs[logs.length - 1]);
    assert.equal(geometry.columnWidth, 344);
    assert.equal(await runWorkbench(['grid', '--width', 'nope']), 2);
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
    writeJson(root, 'tokens/shell/primitive.tokens.json', { primitive: { bg: { $value: '{primitive.missing}', $type: 'color' } } });
    const code = await runWorkbench(['build', '--root', root, '--toolchain', repoRoot]);
    assert.equal(code, 5);
    assert.ok(!existsSync(join(root, 'build')));
  } finally {
    console.error = originalError;
    rmSync(root, { recursive: true, force: true });
  }
});
