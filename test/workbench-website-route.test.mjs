/* global document: readonly, window: readonly */
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { buildWorkbench } from '../src/workbench/workbench-build.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const COLOR = { colorSpace: 'oklch', components: [0.6, 0.15, 250] };

function writeText(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

function makeWorkspace() {
  const root = mkdtempSync(join(tmpdir(), 'website-route-'));
  for (const ns of ['sandbox', 'shell']) {
    writeText(
      root,
      `src/tokens/${ns}/primitive.tokens.json`,
      JSON.stringify({ primitive: { $type: 'color', bg: { $value: COLOR } } }),
    );
    writeText(
      root,
      `src/tokens/${ns}/semantic.tokens.json`,
      JSON.stringify({ semantic: { $type: 'color', surface: { $value: '{primitive.bg}' } } }),
    );
    writeText(root, `src/tokens/${ns}/component.tokens.json`, JSON.stringify({ component: {} }));
  }
  writeText(
    root,
    'src/index.html',
    '<!doctype html><html data-workbench-view="catalog"><body></body></html>\n',
  );
  writeText(
    root,
    'src/preview.html',
    '<!doctype html><html data-workbench-view="preview"><body><div id="preview-root"></div><script type="module" src="build/workbench.js"></script></body></html>\n',
  );
  writeText(root, 'src/styles/main.css', 'body { margin: 0; }\n');
  mkdirSync(join(root, 'src', 'components'), { recursive: true });
  copyFileSync(
    join(
      repoRoot,
      'src',
      'skills',
      'kami-design-prototype',
      'assets',
      'scaffold',
      'components',
      'website.js',
    ),
    join(root, 'src', 'components', 'website.js'),
  );
  writeText(
    root,
    'src/components/main.js',
    [
      "import sitePlan from 'virtual:workbench-site-plan';",
      "import { bindWebsitePlan, mountWebsitePreview } from './website.js';",
      "import 'virtual:workbench-tokens.css';",
      "import '../styles/main.css';",
      'export const website = bindWebsitePlan(sitePlan, {',
      "  stage: 'style-trial',",
      '  renderers: {',
      '    home: () => ({ destroy() {} }),',
      '  },',
      '});',
      "if (document.getElementById('preview-root')) {",
      "  mountWebsitePreview({ root: document.getElementById('preview-root'), website });",
      '}',
      '',
    ].join('\n'),
  );
  return root;
}

function writePlan(root) {
  const planPath = join(root, 'design', 'site-plan.md');
  const plan = {
    kind: 'website-plan',
    schemaVersion: 1,
    title: 'Route site',
    entry: 'home',
    pages: [{ id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' }],
    flows: [],
    trialPageIds: ['home'],
  };
  writeText(
    root,
    'design/site-plan.md',
    `# Plan\n\n\`\`\`json\n${JSON.stringify(plan, null, 2)}\n\`\`\`\n`,
  );
  return planPath;
}

function servePublic(dir) {
  const types = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
  };
  const server = createServer((req, res) => {
    const raw = (req.url ?? '/').split('?')[0];
    const rel = raw === '/' ? '/preview.html' : raw;
    try {
      const body = readFileSync(join(dir, rel));
      res.writeHead(200, { 'Content-Type': types[extname(rel)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, url: `http://127.0.0.1:${address.port}` });
    });
  });
}

let browser;
after(async () => {
  await browser?.close();
});

test('a malformed preview hash renders the unavailable state and keeps the entry link', async () => {
  const root = makeWorkspace();
  let hosted;
  try {
    await buildWorkbench({ root, toolchain: repoRoot, sitePlan: writePlan(root) });
    hosted = await servePublic(join(root, 'public'));
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${hosted.url}/preview.html#/%`);
    await page.waitForFunction(() => document.body.textContent?.includes('Page not found'));
    const state = await page.evaluate(() => ({
      message: document.querySelector('[data-site-page-status="message"]')?.textContent ?? '',
      hash: window.location.hash,
    }));
    assert.match(state.message, /Page not found/);
    assert.deepEqual(errors, []);
    await page.getByRole('link', { name: 'Go to the entry page' }).click();
    await page.waitForFunction(() => document.querySelector('[data-site-page="home"]') !== null);
    assert.equal(await page.locator('[data-site-page="home"]').count(), 1);
    assert.equal(await page.evaluate(() => window.location.hash), '#/home');
  } finally {
    await hosted?.server.close();
    await browser?.close();
    browser = undefined;
    rmSync(root, { recursive: true, force: true });
  }
});
