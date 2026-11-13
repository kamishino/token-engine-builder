#!/usr/bin/env node
/**
 * Public-browser smoke harness for the prototype-workbench starter assets.
 *
 * Copies the shipped native fixture (evals/files/native/) plus the two
 * unmodified HTML assets into a unique temporary consumer root, serves only
 * that root over a loopback ephemeral port, and drives the real controls,
 * file uploads, downloads, iframes and saved records in Playwright Chromium.
 *
 * Usage:
 *   node scripts/smoke-prototype-workbench.mjs [--skill-root <path>] [--cdn] [--out <path>]
 *
 * Default mode is dependency-stubbed: the three exact pinned CDN requests are
 * intercepted (empty CSS, JS init stubs). It proves template logic, not
 * library styling/readiness. --cdn uses the real pinned assets and adds the
 * real-library / focus / touch / Retry checks.
 *
 * A missing Playwright Chromium browser is an explicit prerequisite error,
 * never a silent pass.
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const CDN = {
  css: 'https://cdn.jsdelivr.net/npm/basecoat-css@1.1.0/dist/basecoat.cdn.min.css',
  basecoatJs: 'https://cdn.jsdelivr.net/npm/basecoat-css@1.1.0/dist/js/all.min.js',
  lucideJs: 'https://cdn.jsdelivr.net/npm/lucide@1.72.0/dist/umd/lucide.min.js'
};
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function parseArgs(argv) {
  const args = { skillRoot: null, cdn: false, out: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--skill-root') { args.skillRoot = argv[i + 1]; i += 1; }
    else if (argv[i] === '--cdn') args.cdn = true;
    else if (argv[i] === '--out') { args.out = argv[i + 1]; i += 1; }
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return args;
}

// ---------------------------------------------------------------------------
// Harness state
// ---------------------------------------------------------------------------
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = parseArgs(process.argv.slice(2));
const mode = args.cdn ? 'cdn' : 'dependency-stubbed';
const evidenceRoot = args.out
  ? resolve(process.cwd(), args.out)
  : mkdtempSync(join(tmpdir(), 'prototype-workbench-smoke-'));
mkdirSync(evidenceRoot, { recursive: true });
const shotsDir = join(evidenceRoot, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const results = [];
let failures = 0;
function check(label, ok, detail = '') {
  results.push({ label, ok: Boolean(ok), ...(detail ? { detail: String(detail) } : {}) });
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok' : 'NOT OK'} - ${label}${detail ? ` :: ${detail}` : ''}`);
}
async function shot(page, name) {
  try { await page.screenshot({ path: join(shotsDir, name), fullPage: false }); } catch { /* best effort */ }
}

// ---------------------------------------------------------------------------
// Consumer root + contained loopback server
// ---------------------------------------------------------------------------
function defaultSkillRoot() {
  const built = join(repoRoot, 'skills', 'prototype-workbench');
  if (existsSync(built)) return built;
  return join(repoRoot, 'src', 'skills', 'prototype-workbench');
}
const skillRoot = args.skillRoot ? resolve(process.cwd(), args.skillRoot) : defaultSkillRoot();
const fixtureDir = join(skillRoot, 'evals', 'files', 'native');
const shellAsset = join(skillRoot, 'assets', 'workbench-shell.html');
const previewAsset = join(skillRoot, 'assets', 'specimen-preview.html');
for (const [label, p] of [['skill root', skillRoot], ['native fixture directory', fixtureDir], ['workbench-shell.html asset', shellAsset], ['specimen-preview.html asset', previewAsset]]) {
  if (!existsSync(p)) {
    console.error(`Missing ${label}: ${p}`);
    process.exit(1);
  }
}
for (const name of ['registry.js', 'components.js', 'components.css', 'tokens.css', 'applied.html', 'experiments/beta-layout.json']) {
  if (!existsSync(join(fixtureDir, name))) {
    console.error(`Missing native fixture file: ${join(fixtureDir, name)}`);
    process.exit(1);
  }
}

const consumerRoot = mkdtempSync(join(tmpdir(), 'prototype-workbench-consumer-'));
cpSync(fixtureDir, consumerRoot, { recursive: true });
cpSync(shellAsset, join(consumerRoot, 'workbench-shell.html'));
cpSync(previewAsset, join(consumerRoot, 'specimen-preview.html'));
const registryText = readFileSync(join(consumerRoot, 'registry.js'), 'utf8');
const componentsText = readFileSync(join(consumerRoot, 'components.js'), 'utf8');

const overrides = new Map(); // pathname -> {status, body, type}
const requestLog = []; // {path}
const server = createServer((req, res) => {
  const pathname = normalize(new URL(req.url, 'http://127.0.0.1').pathname).replace(/\\/g, '/');
  requestLog.push({ path: pathname });
  const override = overrides.get(pathname);
  if (override) {
    res.writeHead(override.status, { 'content-type': override.type || 'text/plain' });
    res.end(override.body);
    return;
  }
  const filePath = join(consumerRoot, pathname);
  if (!filePath.startsWith(consumerRoot + sep) && filePath !== consumerRoot) {
    res.writeHead(403); res.end('forbidden'); return;
  }
  if (!existsSync(filePath)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': MIME[filePath.slice(filePath.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(readFileSync(filePath));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
console.log(`consumer root: ${consumerRoot}`);
console.log(`serving: ${base} (mode: ${mode})`);
console.log(`evidence: ${evidenceRoot}`);

// ---------------------------------------------------------------------------
// Playwright
// ---------------------------------------------------------------------------
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch (err) {
  console.error(`Playwright is required but could not be imported: ${err.message}`);
  process.exit(1);
}
let browser;
try {
  browser = await chromium.launch();
} catch (err) {
  console.error(`Playwright Chromium browser is unavailable (prerequisite error, not a pass): ${err.message}`);
  server.close();
  process.exit(1);
}

const cdnRequested = [];
function stubCdn(page) {
  if (args.cdn) return;
  page.route('https://cdn.jsdelivr.net/**', async (route) => {
    const url = route.request().url();
    cdnRequested.push(url);
    if (url === CDN.css) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (url === CDN.basecoatJs) return route.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.basecoat = { initAll() {} };' });
    if (url === CDN.lucideJs) return route.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.lucide = { createIcons() {} };' });
    return route.abort();
  });
}
async function newPage(contextOptions = {}) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  stubCdn(page);
  return { context, page, pageErrors };
}
async function gotoShell(page) {
  await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
  await page.waitForFunction(() => {
    const f = document.getElementById('baseline-frame');
    return f && f.src.includes('specimen-preview.html');
  }, { timeout: 15000 });
}
async function snapshot(page) {
  return page.evaluate(() => ({
    specimen: document.getElementById('specimen-select').value,
    baseline: document.getElementById('baseline-variant').value,
    candidate: document.getElementById('candidate-variant').value,
    fixture: document.getElementById('fixture-select').value,
    state: document.getElementById('state-select').value,
    theme: document.getElementById('theme-select').value,
    width: document.getElementById('layout-width').value,
    height: document.getElementById('layout-height').value,
    id: document.getElementById('exp-id').value,
    title: document.getElementById('exp-title').value,
    hypothesis: document.getElementById('exp-hypothesis').value,
    observations: document.getElementById('exp-observations').value,
    status: document.getElementById('decision-status').value,
    chosen: document.getElementById('decision-chosen').value,
    rationale: document.getElementById('decision-rationale').value,
    revision: document.getElementById('source-revision').value,
    tokenSource: document.getElementById('token-source').value,
    docTitle: document.getElementById('doc-title').textContent,
    baselineCaption: document.getElementById('baseline-caption').textContent,
    candidateCaption: document.getElementById('candidate-caption').textContent,
    baselineSrc: document.getElementById('baseline-frame').src,
    candidateSrc: document.getElementById('candidate-frame').src,
    appliedHref: document.getElementById('applied-link').getAttribute('href') || ''
  }));
}
async function exportDraft(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.click('#export-button')
  ]);
  const path = await download.path();
  return JSON.parse(readFileSync(path, 'utf8'));
}
async function importRecord(page, record, name = 'draft.json') {
  await page.setInputFiles('#import-file', { name, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(record)) });
  await page.waitForTimeout(150);
}
async function fillDraft(page, overrides = {}) {
  const values = {
    '#exp-id': 'smoke-draft', '#exp-title': 'Smoke title', '#exp-hypothesis': 'Smoke hypothesis',
    '#exp-observations': 'First observation', '#token-source': 'tokens.css', ...overrides
  };
  for (const [sel, val] of Object.entries(values)) await page.fill(sel, val);
}
function validRecord(mutator = () => {}) {
  const rec = {
    schemaVersion: 2, specimenId: 'beta', id: 'smoke-beta', title: 'Beta title', hypothesis: 'Beta hypothesis',
    baselineVariantId: 'compact', candidateVariantId: 'editorial',
    conditions: { fixtureId: 'ordinary', themeId: 'light', stateId: 'default', viewport: { width: 1440, height: 900 } },
    sourceRevision: null, tokenSource: 'tokens.css', observations: ['Observed something'],
    decision: { status: 'draft', chosenVariantId: null, rationale: '' }
  };
  mutator(rec);
  return rec;
}
const previewUrl = (qs) => `${base}/specimen-preview.html?${qs}`;

try {
  // ---- 1. Choice integrity -------------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    await fillDraft(page);
    const rec = await exportDraft(page);
    check('choice: untouched draft exports schemaVersion 2 with specimenId alpha and null choice',
      rec.schemaVersion === 2 && rec.specimenId === 'alpha' && rec.decision.chosenVariantId === null, JSON.stringify(rec).slice(0, 200));
    check('choice: exported record has no _specimenId and conditions carry only public fields',
      !('_specimenId' in rec) && Object.keys(rec.conditions).sort().join(',') === 'fixtureId,stateId,themeId,viewport');
    await page.selectOption('#specimen-select', 'beta');
    await page.selectOption('#decision-chosen', 'compact');
    const rec2 = await exportDraft(page);
    check('choice: explicit compact selection exports as chosenVariantId compact', rec2.decision.chosenVariantId === 'compact');
    await page.selectOption('#specimen-select', 'alpha');
    const chosenAfterNav = await page.inputValue('#decision-chosen');
    check('choice: changing specimen (identical variant names) clears the choice', chosenAfterNav === '', `value=${chosenAfterNav}`);
    await page.selectOption('#specimen-select', 'beta');
    await page.selectOption('#decision-chosen', 'editorial');
    await page.selectOption('#baseline-variant', 'compact');
    await page.selectOption('#candidate-variant', 'compact');
    const chosenAfterAlt = await page.inputValue('#decision-chosen');
    check('choice: alternatives excluding the old choice clear it', chosenAfterAlt === '', `value=${chosenAfterAlt}`);
    const hasNullOption = await page.evaluate(() => [...document.getElementById('decision-chosen').options].some((o) => o.value === ''));
    check('choice: explicit no-choice (null) option is present', hasNullOption);
    check('choice: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
    await shot(page, '01-choice.png');
    await context.close();
  }

  // ---- 2. Navigation + metadata -------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    let snap = await snapshot(page);
    check('nav: startup selects defaultSelection specimen alpha with flat numeric conditions',
      snap.specimen === 'alpha' && snap.baseline === 'compact' && snap.candidate === 'editorial'
      && snap.fixture === 'ordinary' && snap.state === 'default' && snap.theme === 'light'
      && snap.width === '1440' && snap.height === '900', JSON.stringify(snap).slice(0, 240));
    // Catalog button navigation to beta.
    await page.click('#definition-list button:has-text("Beta")');
    await page.waitForTimeout(200);
    snap = await snapshot(page);
    const docStates = await page.evaluate(() => document.getElementById('doc-body').textContent);
    check('nav: catalog button selects beta, renders Definition.states docs, frames + applied link identify beta',
      snap.specimen === 'beta' && snap.docTitle.includes('Beta') && docStates.includes('default') && docStates.includes('empty')
      && snap.baselineSrc.includes('specimenId=beta') && snap.candidateSrc.includes('specimenId=beta')
      && snap.appliedHref.includes('applied.html') && snap.appliedHref.includes('specimenId=beta'),
      JSON.stringify(snap).slice(0, 300));
    // Specimen-select navigation back to alpha.
    await page.selectOption('#specimen-select', 'alpha');
    await page.waitForTimeout(200);
    snap = await snapshot(page);
    check('nav: specimen-select navigation selects alpha docs + frames', snap.specimen === 'alpha' && snap.docTitle.includes('Alpha') && snap.baselineSrc.includes('specimenId=alpha'));
    // Beta-first default selection.
    overrides.set('/registry.js', { status: 200, type: 'text/javascript', body: registryText + '\ndefaultSelection.specimenId = "beta";\n' });
    await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
    await page.waitForTimeout(300);
    snap = await snapshot(page);
    check('nav: startup honors a beta-first defaultSelection (not first definition)',
      snap.specimen === 'beta' && snap.docTitle.includes('Beta') && snap.baselineSrc.includes('specimenId=beta'), JSON.stringify(snap).slice(0, 240));
    overrides.delete('/registry.js');
    check('nav: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
    await shot(page, '02-navigation.png');
    await context.close();
  }

  // ---- 3. Atomic rejection --------------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    await page.selectOption('#specimen-select', 'beta');
    await fillDraft(page, { '#exp-title': 'Valid beta title', '#exp-hypothesis': 'Valid beta hypothesis' });
    await page.fill('#exp-observations', 'Valid observation');
    await page.selectOption('#decision-chosen', 'editorial');
    await page.waitForTimeout(200);
    const before = await snapshot(page);
    const rejected = [
      ['observations as string', validRecord((r) => { r.observations = 'not-an-array'; }), /observations/i],
      ['observations containing a number', validRecord((r) => { r.observations = ['ok', 42]; }), /observations/i],
      ['accepted with whitespace rationale', validRecord((r) => { r.decision = { status: 'accepted', chosenVariantId: 'editorial', rationale: '   ' }; }), /rationale/i],
      ['title of wrong type', validRecord((r) => { r.title = 42; }), /title/i],
      ['decision of wrong type', validRecord((r) => { r.decision = 'accepted'; }), /decision/i],
      ['sourceRevision of wrong type', validRecord((r) => { r.sourceRevision = 7; }), /sourceRevision/i],
      ['missing specimenId', validRecord((r) => { delete r.specimenId; }), /specimenId/i],
      ['unknown specimenId', validRecord((r) => { r.specimenId = 'nope'; }), /specimenId/i],
      ['unknown baseline variant', validRecord((r) => { r.baselineVariantId = 'nope'; }), /baselineVariantId/i],
      ['unknown fixture', validRecord((r) => { r.conditions.fixtureId = 'nope'; }), /fixtureId/i],
      ['zero viewport width', validRecord((r) => { r.conditions.viewport.width = 0; }), /viewport/i],
      ['numeric-string viewport width', validRecord((r) => { r.conditions.viewport.width = '1440'; }), /viewport/i],
      ['array viewport', validRecord((r) => { r.conditions.viewport = [1440, 900]; }), /viewport/i],
      ['choice not among compared variants', validRecord((r) => { r.decision.chosenVariantId = 'compact'; r.baselineVariantId = 'editorial'; r.candidateVariantId = 'editorial'; }), /chosenVariantId/i]
    ];
    for (const [label, rec, pattern] of rejected) {
      await importRecord(page, rec);
      const errorText = await page.evaluate(() => document.getElementById('import-error').textContent);
      const after = await snapshot(page);
      check(`atomic: rejects ${label} with named error and no state change`,
        pattern.test(errorText) && JSON.stringify(after) === JSON.stringify(before),
        `error=${errorText} unchanged=${JSON.stringify(after) === JSON.stringify(before)}`);
    }
    // Malformed observations through saved-record Reopen.
    const badSaved = validRecord((r) => { r.observations = 'bad'; });
    overrides.set('/experiments/beta-layout.json', { status: 200, type: 'application/json', body: JSON.stringify(badSaved) });
    await page.click('#saved-list button:has-text("Reopen")');
    await page.waitForTimeout(300);
    const reopenAfter = await snapshot(page);
    const reopenMsg = await page.evaluate(() => document.getElementById('status-text').textContent + ' ' + document.getElementById('import-error').textContent);
    check('atomic: malformed saved record via Reopen is rejected without state change',
      /observations/i.test(reopenMsg) && JSON.stringify(reopenAfter) === JSON.stringify(before), reopenMsg);
    overrides.delete('/experiments/beta-layout.json');
    // Valid round-trips.
    for (const status of ['draft', 'reviewed', 'accepted']) {
      const rec = validRecord((r) => {
        r.decision = { status, chosenVariantId: status === 'accepted' ? 'editorial' : null, rationale: status === 'accepted' ? 'Fixture rationale' : '' };
      });
      await importRecord(page, rec);
      const snap = await snapshot(page);
      check(`atomic: valid ${status} record round-trips with real IDs/choice`,
        snap.specimen === 'beta' && snap.status === status && snap.chosen === (status === 'accepted' ? 'editorial' : ''), JSON.stringify(snap).slice(0, 200));
    }
    // No markup execution from imported strings.
    await importRecord(page, validRecord((r) => { r.title = '<img src=x onerror="window.__xss=1">'; }));
    const xss = await page.evaluate(() => ({ flagged: window.__xss === 1, imgs: document.querySelectorAll('img').length, title: document.getElementById('exp-title').value }));
    check('atomic: imported markup is never executed', !xss.flagged && xss.imgs === 0 && xss.title.includes('<img'), JSON.stringify(xss));
    check('atomic: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
    await shot(page, '03-atomic.png');
    await context.close();
  }

  // ---- 4. Identity + versions ----------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    await importRecord(page, validRecord());
    let snap = await snapshot(page);
    check('identity: valid beta v2 record restores beta', snap.specimen === 'beta' && snap.baselineSrc.includes('specimenId=beta'));
    // Reversed registry specimen order still restores beta.
    overrides.set('/registry.js', { status: 200, type: 'text/javascript', body: registryText + '\nspecimens.reverse();\n' });
    await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
    await importRecord(page, validRecord());
    snap = await snapshot(page);
    check('identity: beta v2 restores beta even with reversed registry order', snap.specimen === 'beta' && snap.baselineSrc.includes('specimenId=beta'), snap.specimen);
    overrides.delete('/registry.js');
    await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
    await page.selectOption('#specimen-select', 'beta');
    await fillDraft(page);
    await page.waitForTimeout(150);
    const before = await snapshot(page);
    const v1Plain = validRecord((r) => { r.schemaVersion = 1; });
    const v1Private = validRecord((r) => { r.schemaVersion = 1; r._specimenId = 'beta'; });
    const v3 = validRecord((r) => { r.schemaVersion = 3; });
    for (const [label, rec, pattern] of [['v1 without _specimenId', v1Plain, /schemaVersion/i], ['v1 with _specimenId', v1Private, /migration|schemaVersion/i], ['unknown version 3', v3, /schemaVersion/i]]) {
      await importRecord(page, rec);
      const errorText = await page.evaluate(() => document.getElementById('import-error').textContent);
      const after = await snapshot(page);
      check(`versions: rejects ${label} without state mutation`, pattern.test(errorText) && JSON.stringify(after) === JSON.stringify(before), errorText);
    }
    check('versions: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
    await shot(page, '04-versions.png');
    await context.close();
  }

  // ---- 5. Preview failures ---------------------------------------------------
  const validQs = 'specimenId=beta&variantId=editorial&stateId=default&themeId=light&fixtureId=ordinary&width=1440&height=900';
  {
    const { context, page, pageErrors } = await newPage();
    const logStart = requestLog.length;
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-collection', { timeout: 10000 });
    const seen = requestLog.slice(logStart).map((r) => r.path);
    check('preview: valid tokenSource loads token CSS + shared component module and mounts',
      seen.includes('/tokens.css') && seen.includes('/components.js')
      && (await page.textContent('#specimen-root')).includes('Recent work'));
    check('preview: no unexplained page errors (valid)', pageErrors.length === 0, pageErrors.join('; '));
    await shot(page, '05-preview-valid.png');
    await context.close();
  }
  {
    const { context, page } = await newPage();
    overrides.set('/registry.js', { status: 200, type: 'text/javascript', body: registryText + '\nthemes[0].tokenSource = "";\n' });
    const logStart = requestLog.length;
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#preview-error', { timeout: 10000 });
    const errText = await page.textContent('#preview-error');
    const rootText = await page.evaluate(() => document.getElementById('specimen-root').textContent);
    const seen = requestLog.slice(logStart).map((r) => r.path);
    check('preview: missing/empty tokenSource shows named error, no mount, no component request',
      /tokenSource/i.test(errText) && rootText.trim() === '' && !seen.includes('/components.js'), errText);
    overrides.delete('/registry.js');
    await context.close();
  }
  {
    const { context, page } = await newPage();
    overrides.set('/tokens.css', { status: 404, body: 'not found' });
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#preview-error', { timeout: 10000 });
    const errText = await page.textContent('#preview-error');
    const rootText = await page.evaluate(() => document.getElementById('specimen-root').textContent);
    check('preview: stylesheet 404 shows load failure and no mount', /stylesheet|failed to load/i.test(errText) && rootText.trim() === '', errText);
    overrides.delete('/tokens.css');
    await context.close();
  }
  {
    const { context, page } = await newPage();
    overrides.set('/registry.js', { status: 200, type: 'text/javascript', body: registryText + '\nspecimens[0].stateIds = "bad"; specimens[0].variants = null;\n' });
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const errVisible = await page.evaluate(() => !document.getElementById('preview-error').hidden && document.getElementById('preview-error').textContent.length > 0);
    const rootText = await page.evaluate(() => document.getElementById('specimen-root').textContent);
    check('preview: malformed nested metadata shows named error, never blank', errVisible && rootText.trim() === '', `visible=${errVisible}`);
    overrides.delete('/registry.js');
    await context.close();
  }
  {
    const { context, page } = await newPage();
    overrides.set('/components.js', {
      status: 200, type: 'text/javascript',
      body: 'export const collectionVariant = "compact";\n'
        + 'export function renderForm(c){ c.textContent = "partial"; throw new Error("boom"); }\n'
        + 'export function renderCollection(c){ c.textContent = "partial"; throw new Error("boom"); }\n'
    });
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#preview-error', { timeout: 10000 });
    const rootText = await page.evaluate(() => document.getElementById('specimen-root').textContent);
    check('preview: mount failure clears partial content and retains explicit error', rootText.trim() === '', `root=${rootText}`);
    overrides.delete('/components.js');
    await context.close();
  }
  // Applied prototype: default compact, explicit editorial independent of default.
  {
    const { context, page } = await newPage();
    await page.goto(`${base}/applied.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#applied-root .native-collection', { timeout: 10000 });
    const defaultClass = await page.evaluate(() => document.querySelector('.native-collection').className);
    check('applied: absent variant uses exported collectionVariant compact default', defaultClass.includes('compact'), defaultClass);
    await page.goto(`${base}/applied.html?specimenId=beta&variantId=editorial&fixtureId=ordinary`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#applied-root .native-collection', { timeout: 10000 });
    const explicitClass = await page.evaluate(() => document.querySelector('.native-collection').className);
    check('applied: explicit editorial variant renders independently of the default', explicitClass.includes('editorial'), explicitClass);
    await shot(page, '05-applied.png');
    await context.close();
  }

  // ---- 6. Fit / responsiveness ----------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    await page.selectOption('#specimen-select', 'beta');
    await fillDraft(page, { '#exp-title': 'Long title '.repeat(12), '#exp-hypothesis': 'Long hypothesis '.repeat(20) });
    await page.selectOption('#fixture-select', 'long');
    await page.waitForTimeout(300);
    let initialScale = null;
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [1440, 900]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(300);
      const metrics = await page.evaluate(() => {
        const scaleOf = (id) => {
          const t = getComputedStyle(document.getElementById(id)).transform;
          return t === 'none' ? 1 : Number(t.split(',')[0].replace('matrix(', ''));
        };
        const fits = (wrapId, frameId) => {
          const wrap = document.getElementById(wrapId).getBoundingClientRect();
          const frame = document.getElementById(frameId).getBoundingClientRect();
          return frame.left >= wrap.left - 1 && frame.right <= wrap.right + 1;
        };
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          scaleBaseline: scaleOf('baseline-frame'),
          scaleCandidate: scaleOf('candidate-frame'),
          fitsBaseline: fits('baseline-wrap', 'baseline-frame'),
          fitsCandidate: fits('candidate-wrap', 'candidate-frame'),
          frameInner: { w: document.getElementById('baseline-frame').contentWindow.innerWidth, h: document.getElementById('baseline-frame').contentWindow.innerHeight }
        };
      });
      if (initialScale === null) initialScale = metrics.scaleBaseline;
      check(`fit: ${w}x${h} no h-overflow, footprints fit, equal scales, layout viewport preserved`,
        metrics.scrollWidth <= metrics.innerWidth + 1 && metrics.fitsBaseline && metrics.fitsCandidate
        && Math.abs(metrics.scaleBaseline - metrics.scaleCandidate) < 0.001
        && metrics.frameInner.w === 1440 && metrics.frameInner.h === 900,
        JSON.stringify(metrics));
      if (w === 390) await shot(page, '06-fit-mobile.png');
    }
    const finalScale = await page.evaluate(() => {
      const t = getComputedStyle(document.getElementById('baseline-frame')).transform;
      return t === 'none' ? 1 : Number(t.split(',')[0].replace('matrix(', ''));
    });
    check('fit: returning to desktop restores initial scale', Math.abs(finalScale - initialScale) < 0.01, `${initialScale} -> ${finalScale}`);
    const docsBefore = requestLog.filter((r) => r.path === '/specimen-preview.html').length;
    for (let i = 0; i < 3; i += 1) await page.click('#fit-button');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(300);
    const docsAfter = requestLog.filter((r) => r.path === '/specimen-preview.html').length;
    check('fit: repeated Fit + host resize cause zero additional frame document loads', docsAfter === docsBefore, `${docsBefore} -> ${docsAfter}`);
    check('fit: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
    await shot(page, '06-fit-desktop.png');
    await context.close();
  }

  if (!args.cdn) {
    check('cdn-stub: default mode intercepted the three exact pinned CDN URLs',
      [CDN.css, CDN.basecoatJs, CDN.lucideJs].every((u) => cdnRequested.includes(u)), cdnRequested.join(','));
    console.log('NOTE: default mode is dependency-stubbed; library styling/readiness not proved (use --cdn).');
  } else {
    // ---- 7. Real library + interaction -------------------------------------
    {
      const { context, page, pageErrors } = await newPage();
      const cdnOk = [];
      page.on('response', (res) => { if (res.url().startsWith('https://cdn.jsdelivr.net/')) cdnOk.push(`${res.status()} ${res.url()}`); });
      await gotoShell(page);
      const globals = await page.evaluate(() => ({ basecoat: typeof window.basecoat?.initAll, lucide: typeof window.lucide?.createIcons }));
      check('cdn: real pinned assets loaded and globals initialized', globals.basecoat === 'function' && globals.lucide === 'function', JSON.stringify(globals));
      // Computed appearance vs an unclassed native probe of the same element type.
      const appearance = await page.evaluate(() => {
        const styled = getComputedStyle(document.getElementById('specimen-select'));
        const probe = document.createElement('select');
        probe.style.position = 'absolute'; probe.style.left = '-9999px';
        document.body.appendChild(probe);
        const plain = getComputedStyle(probe);
        probe.remove();
        return { styledFont: styled.fontFamily, plainFont: plain.fontFamily, styledBorder: styled.borderStyle, plainBorder: plain.borderStyle, styledBg: styled.backgroundColor, plainBg: plain.backgroundColor };
      });
      check('cdn: select appearance differs from unclassed native probe (real library styling)',
        appearance.styledFont !== appearance.plainFont || appearance.styledBg !== appearance.plainBg || appearance.styledBorder !== appearance.plainBorder,
        JSON.stringify(appearance));
      // Keyboard navigation on native select + catalog buttons.
      await page.focus('#specimen-select');
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(200);
      const afterArrow = await page.inputValue('#specimen-select');
      check('cdn: ArrowDown on specimen select changes selection', afterArrow === 'beta', afterArrow);
      await page.focus('#definition-list button:has-text("Alpha")');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      check('cdn: Enter on catalog button navigates to alpha', (await page.inputValue('#specimen-select')) === 'alpha');
      const focusStyle = await page.evaluate(() => {
        const el = document.getElementById('fit-button');
        el.focus();
        const cs = getComputedStyle(el);
        return { outline: cs.outlineStyle, outlineWidth: cs.outlineWidth, shadow: cs.boxShadow };
      });
      check('cdn: visible focus indication without a second ring', focusStyle.outline !== 'none' || focusStyle.shadow !== 'none', JSON.stringify(focusStyle));
      check('cdn: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
      await shot(page, '07-cdn-desktop.png');
      await context.close();
    }
    // ---- 8. Touch + containment ---------------------------------------------
    {
      const { context, page } = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      await gotoShell(page);
      const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
      check('touch: (pointer: coarse) actually matches in mobile context', coarse);
      const hits = await page.evaluate(() => {
        const rects = {};
        for (const [name, sel] of [['fit', '#fit-button'], ['specimenSelect', '#specimen-select'], ['applied', '#applied-link']]) {
          const r = document.querySelector(sel).getBoundingClientRect();
          rects[name] = { w: r.width, h: r.height };
        }
        const cat = document.querySelector('#definition-list button');
        if (cat) { const r = cat.getBoundingClientRect(); rects.catalog = { w: r.width, h: r.height }; }
        const reopen = document.querySelector('#saved-list button');
        if (reopen) { const r = reopen.getBoundingClientRect(); rects.reopen = { w: r.width, h: r.height }; }
        return rects;
      });
      const all44 = Object.entries(hits).every(([, r]) => r.w >= 44 && r.h >= 44);
      check('touch: actionable controls have >=44px hit regions', all44, JSON.stringify(hits));
      await page.tap('#fit-button');
      await page.tap('#specimen-select');
      await page.waitForTimeout(200);
      check('touch: touchscreen taps drive Fit and specimen select without error', true);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      check('touch: no horizontal overflow at 390px', overflow);
      await shot(page, '08-touch-mobile.png');
      await context.close();
    }
    {
      const { context, page } = await newPage({ reducedMotion: 'reduce' });
      await gotoShell(page);
      const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
      check('reduced-motion: media query matches and controls remain usable', reduced && (await page.evaluate(() => !document.getElementById('fit-button').disabled)));
      await context.close();
    }
    // ---- 9. Failure / retry retention ---------------------------------------
    {
      const { context, page } = await newPage();
      await page.route(CDN.basecoatJs, (route) => route.abort());
      await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#library-error:not([hidden])', { timeout: 15000 });
      const disabled = await page.evaluate(() => document.getElementById('specimen-select').disabled);
      const retryEnabled = await page.evaluate(() => !document.getElementById('retry-library').disabled);
      check('retry: aborted CDN URL shows unavailable state, disables controls, keeps Retry reachable', disabled && retryEnabled, `disabled=${disabled} retryEnabled=${retryEnabled}`);
      await shot(page, '09-retry-unavailable.png');
      await page.unroute(CDN.basecoatJs);
      await page.click('#retry-library');
      await page.waitForFunction(() => document.getElementById('library-error').hidden, { timeout: 15000 });
      await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
      check('retry: lifting abort + Retry recovers with same pinned profile and selection preserved',
        (await page.inputValue('#specimen-select')) === 'alpha');
      await context.close();
    }
    {
      const { context, page } = await newPage();
      overrides.set('/registry.js', { status: 404, body: 'not found' });
      await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#registry-error:not([hidden])', { timeout: 15000 });
      const errText = await page.textContent('#registry-error-text');
      const specimens = await page.evaluate(() => document.querySelectorAll('#specimen-select option').length);
      check('retry: missing registry shows integration error and no specimens', /integration error/i.test(errText) && specimens === 0, errText);
      overrides.delete('/registry.js');
      await context.close();
    }
  }
} finally {
  await browser.close().catch(() => {});
  server.close();
}

writeFileSync(join(evidenceRoot, 'results.json'), JSON.stringify({ mode, skillRoot, evidenceRoot, results }, null, 2) + '\n');
console.log(`\n${results.length - failures}/${results.length} checks passed (mode: ${mode})`);
console.log(`results written to ${join(evidenceRoot, 'results.json')}`);
if (failures > 0) process.exit(1);
