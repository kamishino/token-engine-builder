import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { startWorkspaceExplorer } from '../src/skills/kami-design-guide/scripts/lib/workspace-server.ts';
import { runWorkspaceView } from '../src/skills/kami-design-guide/scripts/workspace-view.ts';

const repo = process.cwd();
const guideRoot = join(repo, 'src', 'skills', 'kami-design-guide');

function write(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
}

/** A packaged-looking guide skill root: local assets plus shared UI. */
function makeSkillRoot() {
  const root = mkdtempSync(join(tmpdir(), 'workspace-explorer-skill-'));
  cpSync(
    join(guideRoot, 'assets', 'workspace-explorer'),
    join(root, 'assets', 'workspace-explorer'),
    {
      recursive: true,
    },
  );
  cpSync(join(repo, 'src', 'shared', 'templates', 'kami-ui'), join(root, 'templates', 'kami-ui'), {
    recursive: true,
  });
  return root;
}

function indexText(extraRow = '') {
  return [
    '# Design Workspace',
    '',
    '## Application target',
    '',
    '- Status: not configured',
    '',
    '## Prototypes',
    '',
    '| Name | Source | Record | Status |',
    '| ---- | ------ | ------ | ------ |',
    '| demo | prototypes/demo/src/ | — | authored |',
    extraRow,
    '',
  ]
    .filter((line) => line !== '')
    .join('\n');
}

function makeHub() {
  const root = mkdtempSync(join(tmpdir(), 'workspace-explorer-hub-'));
  const hub = join(root, '.kami-design');
  mkdirSync(join(hub, 'prototypes', 'demo', 'src'), { recursive: true });
  write(join(hub, 'workspace.md'), indexText());
  return hub;
}

function fetchAt(base, path, init) {
  return fetch(`${base.replace(/\/$/, '')}${path}`, { redirect: 'manual', ...init });
}

function rawRequest(port, path, headers) {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path, method: 'GET', headers }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('serves only packaged assets and read-only JSON', async () => {
  const skillRoot = makeSkillRoot();
  const hub = makeHub();
  const server = await startWorkspaceExplorer({ workspace: hub, skillRoot });
  const port = Number(new URL(server.url).port);
  try {
    const shell = await fetchAt(server.url, '/');
    assert.equal(shell.status, 200);
    assert.match(shell.headers.get('content-type') ?? '', /text\/html/);
    assert.equal(shell.headers.get('cache-control'), 'no-store');
    assert.match(shell.headers.get('content-security-policy') ?? '', /default-src 'none'/);
    assert.match(await shell.text(), /Kami Design workspace explorer/);

    for (const [path, type] of [
      ['/explorer.js', /text\/javascript/],
      ['/explorer.css', /text\/css/],
      ['/ui/basecoat.css', /text\/css/],
      ['/ui/presentation.css', /text\/css/],
    ]) {
      const response = await fetchAt(server.url, path);
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get('content-type') ?? '', type, path);
    }

    const model = await (await fetchAt(server.url, '/api/model')).json();
    assert.equal(model.skills.length, 5);
    assert.ok(Array.isArray(model.edges));

    const workspace = await (await fetchAt(server.url, '/api/workspace')).json();
    assert.equal(
      workspace.artifacts.some((artifact) => artifact.kind === 'prototype-source'),
      true,
    );
    assert.equal('approved' in workspace, false);

    assert.equal((await fetchAt(server.url, '/nope')).status, 404);
    assert.equal((await fetchAt(server.url, '/api/workspace?x=1')).status, 400);
    assert.equal((await fetchAt(server.url, '/api/workspace', { method: 'POST' })).status, 405);
    assert.equal((await fetchAt(server.url, '/api/workspace', { method: 'HEAD' })).status, 405);
    assert.equal((await fetchAt(server.url, '/explorer.css', { method: 'HEAD' })).status, 200);

    const badHost = await rawRequest(port, '/', { Host: 'evil.test' });
    assert.equal(badHost.status, 403);
    const badOrigin = await rawRequest(port, '/', {
      Host: `127.0.0.1:${port}`,
      Origin: 'http://evil.test',
    });
    assert.equal(badOrigin.status, 403);
    const sameOrigin = await rawRequest(port, '/', {
      Host: `127.0.0.1:${port}`,
      Origin: `http://127.0.0.1:${port}`,
    });
    assert.equal(sameOrigin.status, 200);
  } finally {
    await server.close();
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(dirname(hub), { recursive: true, force: true });
  }
});

test('refresh observes changes, reports failure as stale and recovers', async () => {
  const skillRoot = makeSkillRoot();
  const hub = makeHub();
  const server = await startWorkspaceExplorer({ workspace: hub, skillRoot });
  try {
    const before = await (await fetchAt(server.url, '/api/workspace')).json();
    assert.equal(
      before.artifacts.some((artifact) => artifact.recordedPath.includes('second')),
      false,
    );

    write(
      join(hub, 'workspace.md'),
      indexText('| second | prototypes/second/src/ | — | authored |'),
    );
    mkdirSync(join(hub, 'prototypes', 'second', 'src'), { recursive: true });
    const changed = await (await fetchAt(server.url, '/api/workspace')).json();
    assert.equal(
      changed.artifacts.some((artifact) => artifact.recordedPath.includes('second')),
      true,
    );

    const index = join(hub, 'workspace.md');
    const original = readFileSync(index, 'utf8');
    rmSync(index);
    const broken = await fetchAt(server.url, '/api/workspace');
    assert.equal(broken.status, 503);
    const error = await broken.json();
    assert.match(error.error, /missing/);

    write(index, original);
    const recovered = await fetchAt(server.url, '/api/workspace');
    assert.equal(recovered.status, 200);
  } finally {
    await server.close();
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(dirname(hub), { recursive: true, force: true });
  }
});

test('close is idempotent and releases the port', async () => {
  const skillRoot = makeSkillRoot();
  const hub = makeHub();
  const server = await startWorkspaceExplorer({ workspace: hub, skillRoot });
  try {
    await server.close();
    await server.close();
    await assert.rejects(() => fetchAt(server.url, '/'));
    assert.equal(existsSync(hub), true);
  } finally {
    rmSync(skillRoot, { recursive: true, force: true });
    rmSync(dirname(hub), { recursive: true, force: true });
  }
});

test('CLI flags are strict and missing resources fail closed', async () => {
  const hub = makeHub();
  const originalError = console.error;
  const originalLog = console.log;
  console.error = () => {};
  console.log = () => {};
  try {
    for (const argv of [
      ['serve'],
      ['serve', '--workspace'],
      ['serve', '--workspace', hub, '--bogus', 'x'],
      ['serve', '--workspace', hub, '--workspace', hub],
      ['serve', '--workspace', hub, 'stray'],
      ['unknown'],
    ]) {
      assert.equal(await runWorkspaceView(argv), 2, argv.join(' '));
    }
    assert.equal(await runWorkspaceView(['--help']), 0);
  } finally {
    console.error = originalError;
    console.log = originalLog;
  }

  const emptySkill = mkdtempSync(join(tmpdir(), 'workspace-explorer-empty-'));
  try {
    const { startWorkspaceExplorer: start } =
      await import('../src/skills/kami-design-guide/scripts/lib/workspace-server.ts');
    await assert.rejects(
      () => start({ workspace: hub, skillRoot: emptySkill }),
      (error) => error.code === 1 && /shared UI|asset missing/.test(error.message),
    );
  } finally {
    rmSync(emptySkill, { recursive: true, force: true });
    rmSync(dirname(hub), { recursive: true, force: true });
  }
});
