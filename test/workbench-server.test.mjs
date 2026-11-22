import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { buildWorkbench, validateWorkbenchOutput } from '../src/workbench/workbench-build.ts';
import { startWorkbenchServer } from '../src/workbench/workbench-server.ts';

const OUTPUT_FILES = ['index.html', 'preview.html', 'build/workbench.js', 'build/workbench.css'];

function write(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/** A marker-valid published tree without building anything. */
function makeOutput(root, extra = {}) {
  const files = { ...Object.fromEntries(OUTPUT_FILES.map((f) => [f, `${f}\n`])), ...extra };
  for (const [rel, content] of Object.entries(files))
    write(join(root, 'public', ...rel.split('/')), content);
  const inventory = [...Object.keys(files), '.workbench-output.json'].sort();
  write(
    join(root, 'public', '.workbench-output.json'),
    `${JSON.stringify({ owner: 'prototype-workbench', files: inventory }, null, 2)}\n`,
  );
  validateWorkbenchOutput(join(root, 'public'));
  return root;
}

function portOf(server) {
  return Number(new URL(server.url).port);
}

async function get(server, path, init) {
  const response = await fetch(`${server.url.replace(/\/$/, '')}${path}`, {
    redirect: 'manual',
    ...init,
  });
  const body = Buffer.from(await response.arrayBuffer());
  return {
    status: response.status,
    type: response.headers.get('content-type'),
    body,
    headers: response.headers,
  };
}

function rawGet(port, rawPath) {
  return new Promise((resolve, reject) => {
    const socket = connect(port, '127.0.0.1');
    let data = '';
    socket.setEncoding('utf8');
    socket.on('data', (chunk) => {
      data += chunk;
    });
    socket.on('end', () => resolve(data));
    socket.on('error', reject);
    socket.write(`GET ${rawPath} HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n`);
  });
}

test('preview surface exposes only the Preview payload', async () => {
  const root = makeOutput(mkdtempSync(join(tmpdir(), 'workbench-server-')));
  const server = await startWorkbenchServer({ root, surface: 'preview' });
  try {
    const index = await get(server, '/');
    assert.equal(index.status, 302);
    assert.equal(index.headers.get('location'), '/preview.html');

    const preview = await get(server, '/preview.html');
    assert.equal(preview.status, 200);
    assert.equal(preview.type, 'text/html; charset=utf-8');
    assert.equal(preview.headers.get('cache-control'), 'no-store');
    assert.equal(preview.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
    assert.equal(preview.body.toString(), 'preview.html\n');

    const script = await get(server, '/build/workbench.js');
    assert.equal(script.status, 200);
    assert.equal(script.type, 'text/javascript; charset=utf-8');

    for (const path of [
      '/index.html',
      '/.workbench-output.json',
      '/components/main.js',
      '/nope.png',
    ]) {
      const denied = await get(server, path);
      assert.equal(denied.status, 404, path);
      assert.equal(denied.body.toString(), 'Not Found\n');
    }

    const posted = await get(server, '/preview.html', { method: 'POST' });
    assert.equal(posted.status, 405);
    assert.equal(posted.headers.get('allow'), 'GET, HEAD');

    const head = await fetch(`${server.url}preview.html`, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.headers.get('content-length'), String(preview.body.byteLength));
    assert.equal((await head.arrayBuffer()).byteLength, 0);
  } finally {
    await server.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('workbench surface serves the catalog and rejects traversal', async () => {
  const root = makeOutput(mkdtempSync(join(tmpdir(), 'workbench-server-')));
  const server = await startWorkbenchServer({ root });
  try {
    const catalog = await get(server, '/');
    assert.equal(catalog.status, 200);
    assert.equal(catalog.body.toString(), 'index.html\n');

    const port = portOf(server);
    for (const raw of ['/../package.json', '/%2e%2e/package.json', '/assets/../../package.json']) {
      const response = await rawGet(port, raw);
      assert.match(response.split('\r\n')[0] ?? '', /^HTTP\/1\.1 (400|404)/, raw);
    }
    for (const raw of ['/preview%2Fhtml', '/preview%5Chtml', '/%E0%A4%A']) {
      const response = await rawGet(port, raw);
      assert.match(response.split('\r\n')[0] ?? '', /^HTTP\/1\.1 400/, raw);
    }
    const backslash = await rawGet(port, '/..\\package.json');
    assert.match(backslash.split('\r\n')[0] ?? '', /^HTTP\/1\.1 400/);
  } finally {
    await server.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('output replacement and recovery happen without restarting the origin', async () => {
  const root = makeOutput(mkdtempSync(join(tmpdir(), 'workbench-server-')), {
    'assets/icons/logo.svg': '<svg/>\n',
  });
  const server = await startWorkbenchServer({ root, surface: 'preview' });
  try {
    assert.equal((await get(server, '/assets/icons/logo.svg')).status, 200);

    // A changed marker is revalidated against the new inventory.
    write(join(root, 'public', 'assets', 'icons', 'extra.svg'), '<svg/>\n');
    const markerPath = join(root, 'public', '.workbench-output.json');
    const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
    marker.files = [...marker.files, 'assets/icons/extra.svg'].sort();
    writeFileSync(markerPath, `${JSON.stringify(marker, null, 2)}\n`);
    assert.equal((await get(server, '/assets/icons/extra.svg')).status, 200);

    // A missing core file reports unavailable, then recovers in place.
    renameSync(join(root, 'public', 'build', 'workbench.js'), join(root, 'moved.js'));
    const unavailable = await get(server, '/build/workbench.js');
    assert.equal(unavailable.status, 503);
    assert.equal(unavailable.body.toString(), 'Workbench output unavailable; rebuild and retry.\n');
    renameSync(join(root, 'moved.js'), join(root, 'public', 'build', 'workbench.js'));
    assert.equal((await get(server, '/build/workbench.js')).status, 200);
  } finally {
    await server.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('symlinks introduced after startup never escape the output root', async (t) => {
  const root = makeOutput(mkdtempSync(join(tmpdir(), 'workbench-server-')));
  const outside = mkdtempSync(join(tmpdir(), 'workbench-outside-'));
  write(join(outside, 'secret.txt'), 'secret\n');
  const server = await startWorkbenchServer({ root });
  try {
    const linkPath = join(root, 'public', 'assets', 'leak.txt');
    try {
      symlinkSync(join(outside, 'secret.txt'), linkPath, 'file');
    } catch {
      t.diagnostic('symlink creation is not permitted here; escape case unverified');
      return;
    }
    const markerPath = join(root, 'public', '.workbench-output.json');
    const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
    marker.files = [...marker.files, 'assets/leak.txt'].sort();
    writeFileSync(markerPath, `${JSON.stringify(marker, null, 2)}\n`);
    const response = await get(server, '/assets/leak.txt');
    assert.equal(response.status, 404);
    assert.ok(!response.body.includes('secret'));
  } finally {
    await server.close();
    rmSync(root, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});

test('a real rebuild refreshes the same origin and an occupied port fails', async () => {
  const repo = process.cwd();
  const root = mkdtempSync(join(tmpdir(), 'workbench-server-build-'));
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
      "import 'virtual:workbench-tokens.css';\nexport const v = 'one';\n",
    );
    await buildWorkbench({ root, toolchain: repo });
    const server = await startWorkbenchServer({ root, surface: 'preview' });
    try {
      const first = (await get(server, '/build/workbench.js')).body.toString();
      assert.match(first, /one/);

      write(
        join(root, 'src/components/main.js'),
        "import 'virtual:workbench-tokens.css';\nexport const v = 'two';\n",
      );
      await buildWorkbench({ root, toolchain: repo });
      const second = (await get(server, '/build/workbench.js')).body.toString();
      assert.match(second, /two/);
      assert.notEqual(first, second);
      assert.ok(existsSync(join(root, 'public', 'preview.html')));

      await assert.rejects(
        () => startWorkbenchServer({ root, surface: 'preview', port: portOf(server) }),
        (error) => error instanceof Error && /EADDRINUSE/.test(error.message),
      );
    } finally {
      await server.close();
    }
    await assert.rejects(() => get(server, '/preview.html'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('serve and export commands reject malformed flags before acting', async () => {
  const { runWorkbench } = await import('../src/skills/kami-design-prototype/scripts/workbench.ts');
  const root = mkdtempSync(join(tmpdir(), 'workbench-cli-'));
  const originalError = console.error;
  const originalLog = console.log;
  console.error = () => {};
  console.log = () => {};
  try {
    const cases = [
      ['serve'],
      ['serve', '--root'],
      ['serve', '--root', root, '--bogus', 'x'],
      ['serve', '--root', root, '--root', root],
      ['serve', '--root', root, '--surface', 'client'],
      ['serve', '--root', root, '--port', 'abc'],
      ['serve', '--root', root, '--port', '70000'],
      ['export'],
      ['export', '--root', root],
      ['export', '--root', root, '--out'],
      ['export', '--out', join(root, 'x')],
      ['export', '--root', root, '--out', join(root, 'x'), 'stray'],
    ];
    for (const argv of cases) {
      assert.equal(await runWorkbench(argv), 2, argv.join(' '));
    }
    assert.equal(await runWorkbench(['--help']), 0);
  } finally {
    console.error = originalError;
    console.log = originalLog;
    rmSync(root, { recursive: true, force: true });
  }
});
