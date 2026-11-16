import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { syncSkillPackages } from '../scripts/build-engine.mjs';
import { startSitemapReview } from '../src/skills/kami-design-site-plan/scripts/lib/review-server.ts';
import {
  buildReviewWorkspace,
  exportSitemapReview,
  scaffoldReviewWorkspace,
} from '../src/skills/kami-design-site-plan/scripts/lib/review-workspace.ts';
import { SitemapReviewError } from '../src/skills/kami-design-site-plan/scripts/lib/review.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Staged installable package: syncSkillPackages injects the shared UI resources. */
function stagedPackageRoot() {
  const root = mkdtempSync(join(tmpdir(), 'review-ws-pkg-'));
  syncSkillPackages(join(repoRoot, 'src', 'skills'), join(root, 'stage'), ['kami-design-site-plan']);
  return { root, packageRoot: join(root, 'stage', 'kami-design-site-plan') };
}

const staged = stagedPackageRoot();
after(() => rmSync(staged.root, { recursive: true, force: true }));
const PACKAGE_ROOT = staged.packageRoot;

function writeText(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
  return abs;
}

function planDoc(pages, flows = []) {
  return {
    kind: 'website-plan',
    schemaVersion: 1,
    title: 'Probe site',
    entry: 'home',
    pages,
    flows,
    trialPageIds: ['home'],
  };
}

const BASE_PAGES = [
  { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
  {
    id: 'about',
    label: 'About',
    type: 'about',
    parentId: 'home',
    required: false,
    reason: 'Trust',
  },
  {
    id: 'contact',
    label: 'Contact',
    type: 'contact',
    parentId: 'home',
    required: true,
    reason: 'Reach us',
  },
  {
    id: 'pay',
    label: 'Pay',
    type: 'external boundary',
    parentId: 'home',
    required: true,
    reason: 'Provider',
    external: 'Card provider',
  },
];

const SPACED_PAGES = [
  { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
  {
    id: 'listing',
    label: 'Laptops',
    type: 'product listing',
    parentId: 'home',
    required: true,
    reason: 'Compare',
  },
  {
    id: 'product',
    label: 'Laptop detail',
    type: 'product detail',
    parentId: 'listing',
    required: true,
    reason: 'Assess',
  },
  {
    id: 'checkout',
    label: 'Checkout',
    type: 'checkout step',
    parentId: 'home',
    required: true,
    reason: 'Pay',
  },
];

function fixturePlan(pages = BASE_PAGES, flows = []) {
  const root = mkdtempSync(join(tmpdir(), 'review-ws-plan-'));
  const planPath = writeText(
    root,
    'site-plan.md',
    `# Probe\n\n\`\`\`json\n${JSON.stringify(planDoc(pages, flows), null, 2)}\n\`\`\`\n`,
  );
  return { root, planPath };
}

function hubFor(fixture) {
  return join(fixture.root, 'hub');
}

async function readSseEvent(url, { timeout = 8000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      const end = text.indexOf('\n\n');
      if (end !== -1) {
        await reader.cancel();
        const line = text
          .slice(0, end)
          .split('\n')
          .find((l) => l.startsWith('data:'));
        return JSON.parse(line.slice(6));
      }
    }
    throw new Error('sse ended without an event');
  } finally {
    clearTimeout(timer);
  }
}

test('scaffold generates per-type schematics and the twelve-pattern gallery without flows', async () => {
  const fixture = fixturePlan();
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hubFor(fixture),
    packageRoot: PACKAGE_ROOT,
  });
  assert.match(review.planRevision, /^[0-9a-f]{64}$/);
  assert.match(review.reviewRevision, /^[0-9a-f]{64}$/);
  assert.ok(existsSync(review.htmlPath) && existsSync(review.mmPath));
  const pageTypes = JSON.parse(readFileSync(join(review.root, 'src', 'page-types.json'), 'utf8'));
  const types = pageTypes.templates.map((t) => t.type).sort();
  assert.deepEqual(types, ['about', 'contact', 'landing']);
  const common = JSON.parse(
    readFileSync(join(review.root, 'src', 'common-page-types.json'), 'utf8'),
  );
  assert.equal(common.patterns.length, 12);
  const html = readFileSync(review.htmlPath, 'utf8');
  assert.ok(html.includes('Page types') && html.includes('Journeys'));
});

test('scaffold preserves space-containing type labels and skips external templates', async () => {
  const fixture = fixturePlan(SPACED_PAGES);
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hubFor(fixture),
    packageRoot: PACKAGE_ROOT,
  });
  const pageTypes = JSON.parse(readFileSync(join(review.root, 'src', 'page-types.json'), 'utf8'));
  const types = pageTypes.templates.map((t) => t.type).sort();
  assert.deepEqual(types, ['checkout step', 'landing', 'product detail', 'product listing']);
  const mm = readFileSync(review.mmPath, 'utf8');
  assert.ok(mm.includes('product listing'));
});

async function readSseUntil(url, pred, { timeout = 15000 } = {}) {
  const start = Date.now();
  for (;;) {
    const event = await readSseEvent(url, { timeout: 4000 });
    if (pred(event)) return event;
    if (Date.now() - start > timeout) throw new Error('sse condition not met in time');
  }
}

test('scaffold rejects invalid presentation inputs before publication', async () => {
  const fixture = fixturePlan();
  const hub = hubFor(fixture);
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hub,
    name: 'probe',
    packageRoot: PACKAGE_ROOT,
  });
  const src = join(review.root, 'src');
  const pageTypesPath = join(src, 'page-types.json');
  const savedPageTypes = readFileSync(pageTypesPath, 'utf8');
  const savedSemantic = readFileSync(
    join(src, 'styles', 'neutral-light', 'tokens', 'semantic', 'base.tokens.json'),
    'utf8',
  );

  const bad = JSON.parse(savedPageTypes);
  bad.templates[0].regions.push({ id: 'Bad ID', kind: 'content', label: 'x', note: '' });
  writeText(review.root, 'src/page-types.json', JSON.stringify(bad));
  await assert.rejects(
    buildReviewWorkspace(review.root),
    (error) => error instanceof SitemapReviewError && /kebab-case/.test(error.message),
  );
  const broken = JSON.parse(savedSemantic);
  broken.semantic.color.accent = { $value: '{primitive.color.missing}', $type: 'color' };
  writeText(
    review.root,
    'src/styles/neutral-light/tokens/semantic/base.tokens.json',
    JSON.stringify(broken),
  );
  writeText(review.root, 'src/page-types.json', savedPageTypes);
  await assert.rejects(
    buildReviewWorkspace(review.root),
    (error) => error instanceof SitemapReviewError && /unresolved alias/.test(error.message),
  );

  const raw = JSON.parse(savedSemantic);
  raw.semantic.color.surface = { $value: '#ffffff', $type: 'color' };
  writeText(
    review.root,
    'src/styles/neutral-light/tokens/semantic/base.tokens.json',
    JSON.stringify(raw),
  );
  await assert.rejects(
    buildReviewWorkspace(review.root),
    (error) => error instanceof SitemapReviewError && /alias value required/.test(error.message),
  );
  writeText(
    review.root,
    'src/styles/neutral-light/tokens/semantic/base.tokens.json',
    savedSemantic,
  );
  const rebuilt = await buildReviewWorkspace(review.root);
  assert.equal(rebuilt.reviewRevision, review.reviewRevision);
});

test('scaffold and export refuse occupied, unowned, and symlinked destinations', async () => {
  const fixture = fixturePlan();
  const hub = hubFor(fixture);
  await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hub,
    name: 'probe',
    packageRoot: PACKAGE_ROOT,
  });
  await assert.rejects(
    scaffoldReviewWorkspace({
      planPath: fixture.planPath,
      workspace: hub,
      name: 'probe',
      packageRoot: PACKAGE_ROOT,
    }),
    (error) => error instanceof SitemapReviewError && error.code === 3,
  );
  const root = join(hub, 'plans', 'probe', 'review');
  writeText(root, 'src/sentinel.txt', 'keep me\n');
  const first = await exportSitemapReview({ root });
  assert.ok(existsSync(first.htmlPath));
  await assert.rejects(
    exportSitemapReview({ root }),
    (error) => error instanceof SitemapReviewError && error.code === 3,
  );
  assert.equal(readFileSync(join(root, 'src', 'sentinel.txt'), 'utf8'), 'keep me\n');

  rmSync(join(root, 'public', '.sitemap-review-output.json'));
  await assert.rejects(
    buildReviewWorkspace(root),
    (error) => error instanceof SitemapReviewError && error.code === 3,
  );

  try {
    const link = join(fixture.root, 'linked-out');
    symlinkSync(root, link, 'junction');
    await assert.rejects(
      exportSitemapReview({ root, outDir: link }),
      (error) => error instanceof SitemapReviewError && error.code === 3,
    );
  } catch (error) {
    if (error.code !== 'EPERM' && error.code !== 'EEXIST') throw error;
  }
});

test('equivalent fixtures produce identical bytes with no absolute leakage', async () => {
  const a = fixturePlan();
  const b = fixturePlan();
  const ra = await scaffoldReviewWorkspace({
    planPath: a.planPath,
    workspace: hubFor(a),
    packageRoot: PACKAGE_ROOT,
  });
  const rb = await scaffoldReviewWorkspace({
    planPath: b.planPath,
    workspace: hubFor(b),
    packageRoot: PACKAGE_ROOT,
  });
  assert.equal(readFileSync(ra.htmlPath, 'utf8'), readFileSync(rb.htmlPath, 'utf8'));
  assert.equal(readFileSync(ra.mmPath, 'utf8'), readFileSync(rb.mmPath, 'utf8'));
  assert.ok(!readFileSync(ra.htmlPath, 'utf8').includes(a.root.split(sep).join('/')));
});

test('source edits change the review revision but not the plan revision', async () => {
  const fixture = fixturePlan();
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hubFor(fixture),
    packageRoot: PACKAGE_ROOT,
  });
  const tokenPath = join(
    review.root,
    'src',
    'styles',
    'neutral-light',
    'tokens',
    'primitive',
    'base.tokens.json',
  );
  const tree = JSON.parse(readFileSync(tokenPath, 'utf8'));
  tree.primitive.dimension['spacing-unit'] = {
    $value: { value: 6, unit: 'px' },
    $type: 'dimension',
  };
  writeFileSync(tokenPath, `${JSON.stringify(tree, null, 2)}\n`);
  const rebuilt = await buildReviewWorkspace(review.root);
  assert.equal(rebuilt.planRevision, review.planRevision);
  assert.notEqual(rebuilt.reviewRevision, review.reviewRevision);
  assert.ok(
    readFileSync(rebuilt.htmlPath, 'utf8').includes(
      '--review-primitive-dimension-spacing-unit: 6px',
    ),
  );
});

test('server follows atomic edits, retains last-valid on errors, and closes cleanly', async () => {
  const fixture = fixturePlan();
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hubFor(fixture),
    packageRoot: PACKAGE_ROOT,
  });
  const server = await startSitemapReview({ root: review.root });
  try {
    const port = new URL(server.url).port;
    const base = `http://127.0.0.1:${port}`;
    const first = await readSseEvent(`${base}/events`);
    assert.equal(first.error, null);
    assert.equal(first.revision, review.reviewRevision);

    const rawResponse = await new Promise((resolve, reject) => {
      import('node:net').then(({ connect }) => {
        const socket = connect(Number(port), '127.0.0.1', () => {
          socket.write('GET / HTTP/1.1\r\nHost: evil.example\r\nConnection: close\r\n\r\n');
        });
        let data = '';
        socket.on('data', (chunk) => {
          data += chunk;
        });
        socket.on('close', () => resolve(data));
        socket.on('error', reject);
      });
    });
    assert.match(rawResponse, /^HTTP\/1\.1 403/);
    assert.equal(await (await fetch(`${base}/nope`)).status, 404);
    assert.equal(await (await fetch(base, { method: 'POST' })).status, 405);

    const edited = readFileSync(fixture.planPath, 'utf8').replace(
      'Probe site',
      'Probe site renamed',
    );
    writeFileSync(fixture.planPath, edited);
    const updated = await readSseUntil(
      `${base}/events`,
      (event) => event.revision !== first.revision,
    );
    assert.equal(updated.error, null);
    const liveHtml = await (await fetch(`${base}/`)).text();
    assert.ok(liveHtml.includes('Probe site renamed'));

    writeFileSync(fixture.planPath, 'not a plan at all ```json');
    const broken = await readSseUntil(`${base}/events`, (event) => event.error !== null);
    assert.equal(broken.revision, updated.revision);
    const retained = await (await fetch(`${base}/`)).text();
    assert.ok(retained.includes('Probe site renamed'));

    writeFileSync(fixture.planPath, edited);
    const recovered = await readSseUntil(`${base}/events`, (event) => event.error === null);
    assert.equal(recovered.error, null);

    const session = await (await fetch(`${base}/session`)).json();
    assert.ok(typeof session.token === 'string' && session.token.length >= 16);
  } finally {
    await server.close();
  }
});

test('server guards host, tokens, bodies, and stale saves without touching sources', async () => {
  const fixture = fixturePlan();
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: hubFor(fixture),
    packageRoot: PACKAGE_ROOT,
  });
  const planBefore = readFileSync(fixture.planPath, 'utf8');
  const server = await startSitemapReview({ root: review.root });
  try {
    const port = new URL(server.url).port;
    const base = `http://127.0.0.1:${port}`;
    const { token } = await (await fetch(`${base}/session`)).json();
    const call = (path, { method = 'POST', headers = {}, body = '{}' } = {}) =>
      fetch(`${base}${path}`, {
        method,
        headers: {
          Origin: base,
          'Content-Type': 'application/json',
          'X-Review-Token': token,
          ...headers,
        },
        body,
      });
    assert.equal(
      await (
        await call('/api/save', { headers: { 'X-Review-Token': 'wrong' } })
      ).status,
      403,
    );
    assert.equal(await (await call('/api/save', { body: '{"baseRevision":1}' })).status, 422);
    const big = await call('/api/save', { body: `{"pad":"${'x'.repeat(1024 * 1024 + 8)}"}` });
    assert.equal(big.status, 413);
    await big.text().catch(() => {});

    const pageTypes = JSON.parse(readFileSync(join(review.root, 'src', 'page-types.json'), 'utf8'));
    const first = await readSseEvent(`${base}/events`);
    const body = {
      baseRevision: first.revision,
      selectedStyle: 'neutral-light',
      tokenEdits: [
        {
          style: 'neutral-light',
          path: 'primitive.color.accent',
          $type: 'color',
          $value: { colorSpace: 'oklch', components: [0.5, 0.1, 180] },
        },
      ],
      pageTypes,
    };
    const saved = await call('/api/save', { body: JSON.stringify(body) });
    assert.equal(saved.status, 200);
    const savedJson = await saved.json();
    assert.equal(savedJson.saved, true);
    const stale = await call('/api/save', { body: JSON.stringify(body) });
    assert.equal(stale.status, 409);

    const stored = JSON.parse(
      readFileSync(
        join(
          review.root,
          'src',
          'styles',
          'neutral-light',
          'tokens',
          'primitive',
          'base.tokens.json',
        ),
        'utf8',
      ),
    );
    assert.deepEqual(stored.primitive.color.accent.$value, {
      colorSpace: 'oklch',
      components: [0.5, 0.1, 180],
    });
    assert.ok(!('hex' in stored.primitive.color.accent.$value));
    assert.equal(readFileSync(fixture.planPath, 'utf8'), planBefore);
    const exported = await exportSitemapReview({ root: review.root });
    assert.ok(existsSync(exported.htmlPath));
    await assert.rejects(
      exportSitemapReview({ root: review.root }),
      (error) => error instanceof SitemapReviewError && error.code === 3,
    );

    const reopened = await startSitemapReview({ root: review.root });
    try {
      const again = await readSseEvent(`http://127.0.0.1:${new URL(reopened.url).port}/events`);
      assert.equal(again.revision, savedJson.reviewRevision);
    } finally {
      await reopened.close();
    }
  } finally {
    await server.close();
  }
});

test('hub block links resolve against the hub directory and stay inside Reviews', async () => {
  const fixture = fixturePlan();
  const hub = join(fixture.root, 'custom-hub');
  const planPath = writeText(
    hub,
    'plans/brief.md',
    `# Brief\n\n\`\`\`json\n${JSON.stringify(planDoc(BASE_PAGES), null, 2)}\n\`\`\`\n`,
  );
  writeText(
    hub,
    'workspace.md',
    '# Hub\n\nUnrelated preamble.\n\n## Reviews\n\nExisting review text.\n\n## Rules\n\nSentinel rule text.\n',
  );
  const review = await scaffoldReviewWorkspace({
    planPath,
    workspace: hub,
    name: 'brief',
    packageRoot: PACKAGE_ROOT,
  });
  const exported = await exportSitemapReview({ root: review.root });
  const snapshotHtml = readFileSync(exported.htmlPath, 'utf8');
  const snapshotMm = readFileSync(exported.mmPath, 'utf8');
  await buildReviewWorkspace(review.root);
  const content = readFileSync(join(hub, 'workspace.md'), 'utf8');
  const reviewsAt = content.indexOf('## Reviews');
  const rulesAt = content.indexOf('## Rules');
  const startAt = content.indexOf('<!-- sitemap-review:brief:start -->');
  const endAt = content.indexOf('<!-- sitemap-review:brief:end -->');
  assert.ok(reviewsAt !== -1 && startAt > reviewsAt && endAt < rulesAt);
  assert.ok(content.includes('Sentinel rule text.'));
  assert.ok(content.includes('Existing review text.'));
  for (const match of content.slice(startAt, endAt).matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const target = resolve(hub, match[1]);
    assert.ok(existsSync(target), `hub link target exists: ${match[1]}`);
  }
  assert.equal(readFileSync(exported.htmlPath, 'utf8'), snapshotHtml);
  assert.equal(readFileSync(exported.mmPath, 'utf8'), snapshotMm);
});
