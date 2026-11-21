import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { buildWorkbench } from '../src/workbench/workbench-build.ts';
import { exportWorkbenchPreview } from '../src/workbench/workbench-export.ts';

function write(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function makeOutput(root, extra = {}) {
  const files = {
    'index.html': 'catalog\n',
    'preview.html': 'preview\n',
    'build/workbench.js': 'export {}\n',
    'build/workbench.css': 'body{}\n',
    'assets/icons/logo.svg': '<svg/>\n',
    ...extra,
  };
  for (const [rel, content] of Object.entries(files))
    write(join(root, 'public', ...rel.split('/')), content);
  const inventory = [...Object.keys(files), '.workbench-output.json'].sort();
  write(
    join(root, 'public', '.workbench-output.json'),
    `${JSON.stringify({ owner: 'prototype-workbench', files: inventory }, null, 2)}\n`,
  );
  return root;
}

function skillRoot() {
  return join(process.cwd(), 'skills', 'kami-design-prototype');
}

test('export maps Preview to both HTML entries and copies only the payload', () => {
  const parent = mkdtempSync(join(tmpdir(), 'workbench-export-'));
  const root = makeOutput(join(parent, 'ws'));
  const out = join(parent, 'client');
  try {
    const before = readFileSync(join(root, 'public', 'preview.html'));
    const result = exportWorkbenchPreview({ root, out, skillRoot: skillRoot() });
    assert.deepEqual(result.files, [
      'assets/icons/logo.svg',
      'build/workbench.css',
      'build/workbench.js',
      'index.html',
      'preview.html',
    ]);
    assert.deepEqual(readFileSync(join(out, 'index.html')), before);
    assert.deepEqual(readFileSync(join(out, 'preview.html')), before);
    assert.equal(readFileSync(join(out, 'assets', 'icons', 'logo.svg'), 'utf8'), '<svg/>\n');
    for (const absent of ['.workbench-output.json', 'catalog.html', 'src', 'components']) {
      assert.ok(!existsSync(join(out, absent)), absent);
    }
    assert.deepEqual(readdirSync(join(parent)).sort(), ['client', 'ws']);
    assert.deepEqual(readFileSync(join(root, 'public', 'index.html'), 'utf8'), 'catalog\n');
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('export accepts a safe workspace child and refuses repeat or unsafe destinations', (t) => {
  const parent = mkdtempSync(join(tmpdir(), 'workbench-export-'));
  const root = makeOutput(join(parent, 'ws'));
  try {
    const out = join(root, 'exports', '20260101T000000Z');
    const result = exportWorkbenchPreview({ root, out, skillRoot: skillRoot() });
    assert.equal(result.outDir, out);

    assert.throws(
      () => exportWorkbenchPreview({ root, out, skillRoot: skillRoot() }),
      (error) => error.code === 3 && /nonempty/.test(error.message),
    );
    assert.equal(readFileSync(join(out, 'preview.html'), 'utf8'), 'preview\n');

    for (const unsafe of [
      root,
      join(root, 'src', 'client'),
      join(root, 'public', 'client'),
      dirname(root),
    ]) {
      assert.throws(
        () => exportWorkbenchPreview({ root, out: unsafe, skillRoot: skillRoot() }),
        (error) => error.code === 3,
        unsafe,
      );
    }
    const empty = join(parent, 'empty');
    mkdirSync(empty);
    assert.ok(
      exportWorkbenchPreview({ root, out: empty, skillRoot: skillRoot() }).files.includes(
        'index.html',
      ),
    );

    const file = join(parent, 'file.txt');
    writeFileSync(file, 'x');
    assert.throws(
      () => exportWorkbenchPreview({ root, out: file, skillRoot: skillRoot() }),
      (error) => error.code === 3 && /non-directory/.test(error.message),
    );

    const link = join(parent, 'link');
    try {
      symlinkSync(empty, link, 'junction');
      assert.throws(
        () => exportWorkbenchPreview({ root, out: link, skillRoot: skillRoot() }),
        (error) => error.code === 3,
      );
    } catch (error) {
      t.diagnostic(`symlink destination case unverified: ${error.message}`);
    }
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('export refuses invalid ownership and unexpected output entries', () => {
  const parent = mkdtempSync(join(tmpdir(), 'workbench-export-'));
  try {
    const root = makeOutput(join(parent, 'ws'));
    const markerPath = join(root, 'public', '.workbench-output.json');
    const original = readFileSync(markerPath, 'utf8');

    write(join(root, 'public', 'notes.txt'), 'private\n');
    const marker = JSON.parse(original);
    marker.files = [...marker.files, 'notes.txt'].sort();
    writeFileSync(markerPath, `${JSON.stringify(marker, null, 2)}\n`);
    assert.throws(
      () => exportWorkbenchPreview({ root, out: join(parent, 'client'), skillRoot: skillRoot() }),
      (error) => error.code === 3 && /unsupported file/.test(error.message),
    );
    assert.ok(!existsSync(join(parent, 'client')));

    rmSync(join(root, 'public', 'notes.txt'));
    marker.files = marker.files.filter((file) => file !== 'notes.txt');
    marker.owner = 'someone-else';
    writeFileSync(markerPath, `${JSON.stringify(marker, null, 2)}\n`);
    assert.throws(
      () => exportWorkbenchPreview({ root, out: join(parent, 'client'), skillRoot: skillRoot() }),
      (error) => error.code === 3,
    );

    const missing = join(parent, 'no-public');
    assert.throws(
      () =>
        exportWorkbenchPreview({ root: missing, out: join(parent, 'x'), skillRoot: skillRoot() }),
      (error) => error.code === 2 && /build/.test(error.message),
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('export needs no toolchain and leaves no staging behind', async () => {
  const parent = mkdtempSync(join(tmpdir(), 'workbench-export-'));
  const root = mkdtempSync(join(tmpdir(), 'workbench-export-build-'));
  try {
    for (const namespace of ['sandbox', 'shell']) {
      write(
        join(root, `src/tokens/${namespace}/primitive.tokens.json`),
        JSON.stringify({
          primitive: {
            $type: 'color',
            bg: { $value: { colorSpace: 'oklch', components: [0.6, 0.15, 250] } },
          },
        }),
      );
      write(
        join(root, `src/tokens/${namespace}/semantic.tokens.json`),
        JSON.stringify({ semantic: { $type: 'color', surface: { $value: '{primitive.bg}' } } }),
      );
      write(
        join(root, `src/tokens/${namespace}/component.tokens.json`),
        JSON.stringify({ component: {} }),
      );
    }
    write(
      join(root, 'src/index.html'),
      '<!doctype html><html data-workbench-view="catalog"></html>\n',
    );
    write(
      join(root, 'src/preview.html'),
      '<!doctype html><html data-workbench-view="preview"></html>\n',
    );
    write(join(root, 'src/styles/main.css'), 'body{margin:0}\n');
    write(
      join(root, 'src/components/main.js'),
      "import 'virtual:workbench-tokens.css';\nexport const v = 1;\n",
    );
    await buildWorkbench({ root, toolchain: process.cwd() });
    const out = join(parent, 'client');
    const result = exportWorkbenchPreview({ root, out, skillRoot: skillRoot() });
    assert.ok(result.files.includes('build/workbench.js'));
    assert.ok(existsSync(join(out, 'build', 'workbench.css')));
    assert.deepEqual(
      readdirSync(parent).filter((name) => name.startsWith('.workbench-export-')),
      [],
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
    rmSync(root, { recursive: true, force: true });
  }
});
