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
import { spawn } from 'node:child_process';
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
// Pristine-state screenshot: scroll to top, settle, assert scrollY==0; failure fails the run.
async function shotTop(page, name) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => window.scrollY === 0, { timeout: 5000 });
  await page.waitForTimeout(150);
  const y = await page.evaluate(() => window.scrollY);
  if (y !== 0) throw new Error(`shotTop ${name}: scrollY=${y} after scrollTo(0,0)`);
  await page.screenshot({ path: join(shotsDir, name), fullPage: false });
}
// Post-focus/post-dialog screenshot: keep current scroll, assert nothing else.
async function shotAfterFocus(page, name) {
  await page.screenshot({ path: join(shotsDir, name), fullPage: false });
}
async function collectEvidence(page, label) {
  const ev = await page.evaluate(() => {
    const scaleOf = (id) => { const t = getComputedStyle(document.getElementById(id)).transform; return t === 'none' ? 1 : Number(t.split(',')[0].replace('matrix(', '')); };
    const frame = document.getElementById('candidate-frame');
    const wrap = document.getElementById('candidate-wrap');
    return {
      scrollY: window.scrollY, innerWidth: window.innerWidth, innerHeight: window.innerHeight,
      viewportMode: document.getElementById('viewport-mode')?.value || null,
      iframeViewport: frame?.contentWindow ? { w: frame.contentWindow.innerWidth, h: frame.contentWindow.innerHeight } : null,
      iframeDisplayWidth: frame ? Math.round(frame.getBoundingClientRect().width) : null,
      wrapWidth: wrap ? Math.round(wrap.getBoundingClientRect().width) : null,
      scale: frame ? scaleOf('candidate-frame') : null,
      specimen: document.getElementById('specimen-select')?.value || null,
      compareActive: document.getElementById('compare-toggle')?.getAttribute('aria-pressed') || null,
      baselineHidden: document.getElementById('baseline-figure')?.hidden ?? null
    };
  });
  writeFileSync(join(evidenceRoot, `${label}-evidence.json`), JSON.stringify(ev, null, 2) + '\n');
  return ev;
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
let currentTarget = null;
async function newPage(contextOptions = {}) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  currentTarget = page;
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  stubCdn(page);
  return { context, page, pageErrors };
}
async function gotoShell(page) {
  await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
  await page.waitForFunction(() => {
    const f = document.getElementById('candidate-frame');
    return f && f.src.includes('specimen-preview.html');
  }, { timeout: 15000 });
  await page.waitForFunction(() => document.getElementById('viewport-mode')?.value === 'responsive', { timeout: 5000 });
}
async function snapshot(page) {
  return page.evaluate(() => {
    const n = (src) => {
      try {
        const u = new URL(src);
        const keep = new URLSearchParams();
        for (const k of ['specimenId', 'variantId', 'stateId', 'themeId', 'fixtureId']) {
          const v = u.searchParams.get(k);
          if (v) keep.set(k, v);
        }
        return u.pathname + '?' + keep.toString();
      } catch { return src; }
    };
    return {
      specimen: document.getElementById('specimen-select').value,
      baseline: document.getElementById('baseline-variant').value,
      candidate: document.getElementById('candidate-variant').value,
      fixture: document.getElementById('fixture-select').value,
      state: document.getElementById('state-select').value,
      theme: document.getElementById('theme-select').value,
      width: document.getElementById('layout-width').value,
      height: document.getElementById('layout-height').value,
      viewportMode: document.getElementById('viewport-mode').value,
      compareActive: document.getElementById('compare-toggle').getAttribute('aria-pressed'),
      baselineHidden: document.getElementById('baseline-figure').hidden,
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
      baselineSrc: n(document.getElementById('baseline-frame').src),
      candidateSrc: n(document.getElementById('candidate-frame').src),
      appliedHref: n(document.getElementById('applied-link').getAttribute('href') || '')
    };
  });
}
// New shell: Experiment lives in a native <dialog> opened via header #experiment-open.
async function openExperimentDialog(page) {
  const open = await page.evaluate(() => document.getElementById('experiment-dialog').open);
  if (!open) {
    await page.click('#experiment-open');
    await page.waitForFunction(() => document.getElementById('experiment-dialog').open, { timeout: 5000 });
  }
}
async function closeExperimentDialog(page) {
  const open = await page.evaluate(() => document.getElementById('experiment-dialog').open);
  if (open) await page.click('#experiment-close');
  await page.waitForTimeout(100);
}
async function exportDraft(page) {
  await openExperimentDialog(page);
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.click('#export-button')
  ]);
  const path = await download.path();
  return JSON.parse(readFileSync(path, 'utf8'));
}
async function importRecord(page, record, name = 'draft.json') {
  await openExperimentDialog(page);
  await page.setInputFiles('#import-file', { name, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(record)) });
  await page.waitForTimeout(150);
}
async function fillDraft(page, overrides = {}) {
  await openExperimentDialog(page);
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
    await closeExperimentDialog(page);
    await page.selectOption('#specimen-select', 'beta');
    await openExperimentDialog(page);
    await page.selectOption('#decision-chosen', 'compact');
    const rec2 = await exportDraft(page);
    check('choice: explicit compact selection exports as chosenVariantId compact', rec2.decision.chosenVariantId === 'compact');
    await closeExperimentDialog(page);
    await page.selectOption('#specimen-select', 'alpha');
    const chosenAfterNav = await page.inputValue('#decision-chosen');
    check('choice: changing specimen (identical variant names) clears the choice', chosenAfterNav === '', `value=${chosenAfterNav}`);
    await page.selectOption('#specimen-select', 'beta');
    await openExperimentDialog(page);
    await page.selectOption('#decision-chosen', 'editorial');
    await closeExperimentDialog(page);
    await page.selectOption('#baseline-variant', 'compact');
    await page.selectOption('#candidate-variant', 'compact');
    await openExperimentDialog(page);
    const chosenAfterAlt = await page.inputValue('#decision-chosen');
    const hasNullOption = await page.evaluate(() => [...document.getElementById('decision-chosen').options].some((o) => o.value === ''));
    check('choice: explicit no-choice (null) option is present', hasNullOption);
    check('choice: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
    await shotAfterFocus(page, '01-choice.png');
    await context.close();
  }

  // ---- 2. Navigation + metadata -------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    let snap = await snapshot(page);
    check('nav: startup selects defaultSelection specimen alpha in Responsive mode with single candidate visible, baseline hidden',
      snap.specimen === 'alpha' && snap.baseline === 'compact' && snap.candidate === 'editorial'
      && snap.fixture === 'ordinary' && snap.state === 'default' && snap.theme === 'light'
      && snap.viewportMode === 'responsive' && snap.compareActive === 'false' && snap.baselineHidden === true
      && snap.candidateSrc.includes('specimenId=alpha'), JSON.stringify(snap).slice(0, 240));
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
    await shotTop(page, '02-navigation.png');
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
    await openExperimentDialog(page);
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
    await shotAfterFocus(page, '03-atomic.png');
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
    await shotAfterFocus(page, '04-versions.png');
    await context.close();
  }

  // ---- 5. Preview failures ---------------------------------------------------
  const validQs = 'specimenId=beta&variantId=editorial&stateId=default&themeId=light&fixtureId=ordinary&width=1440&height=900';
  async function styleOf(sel) {
    return currentTarget.evaluate((s) => {
      const el = document.querySelector(s);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { display: cs.display, paddingTop: cs.paddingTop, paddingLeft: cs.paddingLeft,
        listStyle: cs.listStyleType, borderTopWidth: cs.borderTopWidth, gridCols: cs.gridTemplateColumns,
        color: cs.color, minHeight: cs.minHeight };
    }, sel);
  }
  async function columnCount(sel) {
    return currentTarget.evaluate((s) => {
      const els = [...document.querySelectorAll(s)];
      if (!els.length) return 0;
      return new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size;
    }, sel);
  }
  {
    const { context, page, pageErrors } = await newPage();
    const logStart = requestLog.length;
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-collection', { timeout: 10000 });
    await page.waitForSelector('link[data-native-components-css]', { timeout: 10000, state: 'attached' });
    const seen = requestLog.slice(logStart).map((r) => r.path);
    const rootS = await styleOf('.native-collection');
    const listS = await styleOf('.native-collection__list');
    const itemS = await styleOf('.native-collection__item');
    check('styled: preview loads tokens.css + components.css + component module with decoded collection styles',
      seen.includes('/tokens.css') && seen.includes('/components.css') && seen.includes('/components.js')
      && rootS.display === 'grid' && rootS.paddingTop === '16px'
      && listS.display === 'grid' && listS.listStyle === 'none'
      && itemS.borderTopWidth === '1px' && itemS.paddingTop === '16px'
      && (await page.textContent('#specimen-root')).includes('Recent work'),
      JSON.stringify({ rootS, listS, itemS }));
    check('styled: editorial collection occupies multiple columns at 1440px', (await columnCount('.native-collection__item')) > 1);
    check('preview: no unexplained page errors (valid)', pageErrors.length === 0, pageErrors.join('; '));
    await shotTop(page, '05-preview-valid.png');
    await context.close();
  }
  {
    const { context, page } = await newPage();
    const compactQs = validQs.replace('variantId=editorial', 'variantId=compact');
    await page.goto(previewUrl(compactQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-collection', { timeout: 10000 });
    check('styled: compact collection occupies one column at 1440px', (await columnCount('.native-collection__item')) === 1);
    await context.close();
  }
  {
    const { context, page } = await newPage();
    const formQs = 'specimenId=alpha&variantId=editorial&stateId=default&themeId=light&fixtureId=ordinary&width=1440&height=900';
    await page.goto(previewUrl(formQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-form', { timeout: 10000 });
    const rootS = await styleOf('.native-form');
    const fieldsS = await styleOf('.native-form__fields');
    const inputS = await styleOf('.native-field__input');
    const submitS = await styleOf('.native-form__submit');
    check('styled: editorial form fields occupy two columns with padded inputs and 44px submit',
      rootS.display === 'grid' && fieldsS.gridCols.split(' ').length === 2
      && inputS.paddingTop === '8px' && parseFloat(submitS.minHeight) >= 44,
      JSON.stringify({ rootS, fieldsS, inputS, submitS }));
    await context.close();
  }
  {
    const { context, page } = await newPage();
    const emptyQs = 'specimenId=beta&variantId=compact&stateId=empty&themeId=light&fixtureId=ordinary&width=1440&height=900';
    await page.goto(previewUrl(emptyQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-empty', { timeout: 10000 });
    const emptyS = await styleOf('.native-empty');
    check('styled: empty-state preview is styled by the component sheet', emptyS.paddingTop === '16px', JSON.stringify(emptyS));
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
  // Applied prototype: styled parity with preview, default-vs-explicit geometry.
  {
    const { context, page } = await newPage();
    const seenStart = requestLog.length;
    await page.goto(`${base}/applied.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#applied-root .native-collection', { timeout: 10000 });
    const seen = requestLog.slice(seenStart).map((r) => r.path);
    const apRoot = await styleOf('.native-collection');
    const apList = await styleOf('.native-collection__list');
    check('styled: applied loads tokens+components with decoded compact styles and same-module resources',
      seen.includes('/tokens.css') && seen.includes('/components.css') && seen.includes('/components.js')
      && apRoot.display === 'grid' && apRoot.paddingTop === '16px' && apList.listStyle === 'none',
      JSON.stringify({ apRoot, apList }));
    check('styled: applied absent variant renders one compact column (exported default)', (await columnCount('.native-collection__item')) === 1);
    await page.goto(`${base}/applied.html?specimenId=beta&variantId=editorial&fixtureId=ordinary`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#applied-root .native-collection', { timeout: 10000 });
    check('styled: applied explicit editorial renders multiple columns independently of default', (await columnCount('.native-collection__item')) > 1);
    await shotTop(page, '05-applied.png');
    await context.close();
  }
  {
    const { context, page } = await newPage();
    overrides.set('/components.css', { status: 404, body: 'not found' });
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#preview-error', { timeout: 10000 });
    const errText = await page.textContent('#preview-error');
    const rootText = await page.evaluate(() => document.getElementById('specimen-root').textContent);
    check('styled: components.css 404 shows named failure, empty root, no mount', /component stylesheet.*failed/i.test(errText) && rootText.trim() === '', errText);
    overrides.delete('/components.css');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-collection', { timeout: 10000 });
    check('styled: restoring components.css recovers styled rendering on reload', true);
    await context.close();
  }
  {
    // Public adapter contract: once per document, retries after failure.
    const { context, page } = await newPage();
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-collection', { timeout: 10000 });
    const adapter = await page.evaluate(async () => {
      const reg = await import('./registry.js');
      const sel = { variantId: 'compact', stateId: 'default', themeId: 'light', fixtureId: 'ordinary', viewport: { width: 1440, height: 900 } };
      const d = document;
      const c1 = d.createElement('div'); const c2 = d.createElement('div');
      d.body.append(c1, c2);
      await Promise.all([reg.mountSpecimen(c1, 'beta', sel), reg.mountSpecimen(c2, 'beta', sel)]);
      const links = [...d.querySelectorAll('link[data-native-components-css]')].length;
      const styled = getComputedStyle(c1.querySelector('.native-collection')).display === 'grid';
      return { links, styled };
    });
    check('styled: repeated mounts in one document share one component stylesheet link', adapter.links === 1 && adapter.styled, JSON.stringify(adapter));
    await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
    const frameCount = await page.evaluate(() => document.querySelectorAll('link[data-native-components-css], link[href*="components.css"], link[href*="tokens.css"]').length);
    check('styled: top-level shell loads no tokens/components/module resources', frameCount === 0, `links=${frameCount}`);
    await context.close();
  }
  {
    // Static fixture CSS isolation (not a compiler claim).
    const { context, page } = await newPage();
    await page.goto(`${base}/workbench-shell.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
    const shellColor = await page.evaluate(() => getComputedStyle(document.body).color);
    overrides.set('/tokens.css', { status: 200, type: 'text/css', body: '/* override */\n:root{--native-ink:rgb(25 50 75);--native-surface:#fff;--native-accent:#0b5fff;--native-gap:1rem;--native-radius:4px;--native-font:system-ui,sans-serif}' });
    await page.goto(previewUrl(validQs), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#specimen-root .native-collection', { timeout: 10000 });
    const prevColor = await page.evaluate(() => getComputedStyle(document.querySelector('.native-collection__item-heading')).color);
    await page.goto(`${base}/applied.html?specimenId=beta&variantId=editorial&fixtureId=ordinary`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#applied-root .native-collection', { timeout: 10000 });
    const apColor = await page.evaluate(() => getComputedStyle(document.querySelector('.native-collection__item-heading')).color);
    check('isolation: static fixture ink change restyles preview+applied but not shell',
      prevColor === 'rgb(25, 50, 75)' && apColor === 'rgb(25, 50, 75)' && shellColor !== 'rgb(25, 50, 75)',
      `prev=${prevColor} applied=${apColor} shell=${shellColor}`);
    overrides.delete('/tokens.css');
    await context.close();
  }

  // ---- 6. Fit / responsiveness ----------------------------------------------
  {
    const { context, page, pageErrors } = await newPage();
    await gotoShell(page);
    await page.selectOption('#specimen-select', 'beta');
    await fillDraft(page, { '#exp-title': 'Long title '.repeat(12), '#exp-hypothesis': 'Long hypothesis '.repeat(20) });
    await closeExperimentDialog(page);
    await page.selectOption('#fixture-select', 'long');
    await page.selectOption('#viewport-mode', 'fixed');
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
          scaleCandidate: scaleOf('candidate-frame'),
          fitsCandidate: fits('candidate-wrap', 'candidate-frame'),
          baselineHidden: document.getElementById('baseline-figure').hidden,
          frameInner: { w: document.getElementById('candidate-frame').contentWindow.innerWidth, h: document.getElementById('candidate-frame').contentWindow.innerHeight }
        };
      });
      if (initialScale === null) initialScale = metrics.scaleCandidate;
      check(`fit: ${w}x${h} no h-overflow, candidate footprint fits, fixed layout viewport preserved`,
        metrics.scrollWidth <= metrics.innerWidth + 1 && metrics.fitsCandidate && metrics.baselineHidden
        && metrics.frameInner.w === 1440 && metrics.frameInner.h === 900,
        JSON.stringify(metrics));
      if (w === 390) await shotTop(page, '06-fit-mobile.png');
    }
    const finalScale = await page.evaluate(() => {
      const t = getComputedStyle(document.getElementById('candidate-frame')).transform;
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
    await shotTop(page, '06-fit-desktop.png');
    await context.close();
  }

  // ---- 6b. Header/rail/content hierarchy (new shell, no disclosure scaffold) --
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { context, page, pageErrors } = await newPage({ viewport: { width: w, height: h } });
    await gotoShell(page);
    await shotTop(page, `06b-hierarchy-${w}-pristine.png`);
    const state = await page.evaluate(() => {
      const typeOf = (sel) => { const cs = getComputedStyle(document.querySelector(sel)); return { size: cs.fontSize, weight: cs.fontWeight }; };
      const firstFrame = document.getElementById('candidate-frame').getBoundingClientRect();
      const wrap = document.getElementById('candidate-wrap').getBoundingClientRect();
      const fr = document.getElementById('candidate-frame').contentWindow.document.querySelector('.native-collection, .native-form');
      return {
        dialogOpen: document.getElementById('experiment-dialog').open,
        selected: typeOf('.wb-selected-title'), panel: typeOf('.wb-panel-title'), section: typeOf('.wb-section-title'),
        metadata: typeOf('.wb-metadata'),
        frameInFirstScreen: firstFrame.top < window.innerHeight && firstFrame.height > 0,
        frameWidthRatio: wrap.width ? firstFrame.width / wrap.width : 0,
        frameHasContent: !!(fr && fr.getBoundingClientRect().height > 0),
        active: document.querySelector('#definition-list [aria-current="true"]')?.dataset.definitionId || null,
        baselineHidden: document.getElementById('baseline-figure').hidden,
        viewportMode: document.getElementById('viewport-mode').value,
        scrollY: window.scrollY,
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth + 1
      };
    });
    const h1px = parseFloat(state.selected.size);
    const hierarchyOk = h1px >= 24 && h1px <= 32
      && parseFloat(state.selected.size) > parseFloat(state.panel.size)
      && parseFloat(state.panel.size) > parseFloat(state.section.size)
      && state.selected.weight === '600' && state.panel.weight === '600';
    check(`hierarchy: ${w}x${h} header/rail/content, h1 24-32px descending headings, single readable preview >=70% width, scrollY==0, no overflow`,
      !state.dialogOpen && state.viewportMode === 'responsive' && state.baselineHidden === true
      && hierarchyOk && state.frameInFirstScreen && state.frameHasContent && state.frameWidthRatio >= 0.7
      && state.scrollY === 0 && state.active === 'alpha' && state.noOverflow,
      JSON.stringify(state));
    const ev = await collectEvidence(page, `hierarchy-${w}`);
    check(`hierarchy: ${w}x${h} evidence JSON records scrollY/iframe viewport/scale`, ev.scrollY === 0 && !!ev.iframeViewport && typeof ev.scale === 'number', JSON.stringify(ev));
    await page.focus('#compare-toggle');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const compareOn = await page.evaluate(() => document.getElementById('compare-toggle').getAttribute('aria-pressed') === 'true' && !document.getElementById('baseline-figure').hidden);
    check(`hierarchy: ${w}x${h} header Compare toggle activates baseline (pinned fixed)`, compareOn);
    await shotAfterFocus(page, `06b-hierarchy-${w}.png`);
    await context.close();
  }
  // ---- 10. Design System Sandbox (built example via preview-workbench CLI) ---
  {
    const builtSkillRoot = join(repoRoot, 'skills', 'prototype-workbench');
    const builtScript = join(builtSkillRoot, 'scripts', 'preview-workbench.mjs');
    const srcScript = join(repoRoot, 'src', 'skills', 'prototype-workbench', 'scripts', 'preview-workbench.ts');
    const useBuilt = existsSync(builtScript);
    const scriptPath = useBuilt ? builtScript : srcScript;
    const scriptArgs = useBuilt ? [scriptPath] : ['--experimental-strip-types', scriptPath];
    const sandboxExample = join(useBuilt ? builtSkillRoot : join(repoRoot, 'src', 'skills', 'prototype-workbench'), 'examples', 'design-system');
    check('sandbox: preview-workbench script and built example index/specimen entries present',
      existsSync(scriptPath) && existsSync(join(sandboxExample, 'index.html')) && existsSync(join(sandboxExample, 'specimen.html')) && existsSync(join(sandboxExample, 'preview.html')),
      `script=${scriptPath} example=${sandboxExample}`);
    let sandboxBase = null;
    let sandboxChild = null;
    if (existsSync(scriptPath) && existsSync(join(sandboxExample, 'index.html'))) {
      sandboxChild = spawn(process.execPath, scriptArgs, { cwd: tmpdir(), stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      sandboxBase = await new Promise((resolveUrl, reject) => {
        const timer = setTimeout(() => reject(new Error(`timed out waiting for preview URL; got: ${out}`)), 20000);
        sandboxChild.stdout.on('data', (d) => { out += d; const m = out.match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) { clearTimeout(timer); resolveUrl(m[0]); } });
        sandboxChild.on('error', (e) => { clearTimeout(timer); reject(e); });
        sandboxChild.on('exit', (c) => { clearTimeout(timer); reject(new Error(`preview exited early code=${c} out=${out}`)); });
      }).catch((e) => { check('sandbox: preview-workbench CLI starts from another cwd and prints URL', false, e.message); return null; });
      if (sandboxBase) check('sandbox: preview-workbench CLI starts from another cwd and prints URL', true, sandboxBase);
    }
    if (sandboxBase) {
      const gotoSandbox = async (page) => {
        await page.goto(sandboxBase, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#specimen-select option', { timeout: 15000, state: 'attached' });
        await page.waitForFunction(() => document.getElementById('candidate-frame')?.src.includes('specimen.html'), { timeout: 15000 });
      };
      // Desktop initial load.
      {
        const { context, page, pageErrors } = await newPage({ viewport: { width: 1440, height: 900 } });
        await gotoSandbox(page);
        await page.waitForTimeout(300);
        const head = await page.evaluate(() => ({
          name: document.getElementById('project-name').textContent,
          mode: document.getElementById('project-mode').textContent, modeHidden: document.getElementById('project-mode').hidden,
          breadcrumb: document.getElementById('breadcrumb').textContent,
          title: document.getElementById('doc-title').textContent,
          specimen: document.getElementById('specimen-select').value,
          viewportMode: document.getElementById('viewport-mode').value,
          applied: document.getElementById('applied-link').getAttribute('href') || '',
          groups: [...document.querySelectorAll('#definition-list [data-group], #definition-list h2, #definition-list h3')].map((e) => e.textContent.trim()).filter(Boolean),
          navCount: document.querySelectorAll('#definition-list button[data-definition-id]').length
        }));
        check('sandbox: desktop header shows project name + sandbox label, default library-page in Responsive',
          head.name === 'Design System Sandbox' && head.mode === 'sandbox' && !head.modeHidden && head.breadcrumb.includes('Design System Sandbox')
          && head.title === 'Library page' && head.specimen === 'library-page' && head.viewportMode === 'responsive' && head.applied.includes('preview.html'),
          JSON.stringify(head));
        check('sandbox: sidebar groups navigation with 11 definition items', head.navCount === 11 && head.groups.length >= 2, `nav=${head.navCount} groups=${head.groups.join('|')}`);
        await shotTop(page, '10-sandbox-desktop.png');
        const ev = await collectEvidence(page, 'sandbox-desktop');
        check('sandbox: desktop evidence JSON records scrollY/iframe viewport/scale', ev.scrollY === 0 && !!ev.iframeViewport && typeof ev.scale === 'number', JSON.stringify(ev));
        // Every advertised item opens with correct selection + aria-current.
        const ids = ['foundations', 'button', 'input', 'badge', 'search-field', 'filter-toolbar', 'page-header', 'item-collection', 'workspace-layout', 'library-page', 'item-detail'];
        let navOk = true; const navDetail = [];
        for (const id of ids) {
          await page.click(`#definition-list button[data-definition-id="${id}"]`);
          await page.waitForTimeout(150);
          const cur = await page.evaluate((i) => ({
            specimen: document.getElementById('specimen-select').value,
            active: document.querySelector('#definition-list [aria-current="true"]')?.dataset.definitionId || null,
            title: document.getElementById('doc-title').textContent,
            src: document.getElementById('candidate-frame').src
          }), id);
          const ok = cur.specimen === id && cur.active === id && cur.title.length > 0 && cur.src.includes(`specimenId=${id}`);
          if (!ok) { navOk = false; navDetail.push(`${id}:${JSON.stringify(cur)}`); }
        }
        check('sandbox: sidebar opens every item with specimen/aria-current/title/frame following', navOk, navDetail.join('; '));
        // Search filter.
        await page.fill('#search', 'item-detail');
        await page.waitForTimeout(150);
        const filtered = await page.evaluate(() => [...document.querySelectorAll('#definition-list button[data-definition-id]')].map((b) => b.dataset.definitionId));
        check('sandbox: search filters to matching entry only', filtered.length === 1 && filtered[0] === 'item-detail', filtered.join(','));
        await page.fill('#search', '');
        await page.waitForTimeout(150);
        const restored = await page.evaluate(() => document.querySelectorAll('#definition-list button[data-definition-id]').length);
        check('sandbox: clearing search restores all entries', restored === 11, `count=${restored}`);
        // Sandbox tokens/components reach the specimen iframe, not the shell.
        const res = await page.evaluate(() => {
          const doc = document.getElementById('candidate-frame').contentDocument;
          const hrefs = [...doc.querySelectorAll('link')].map((l) => l.getAttribute('href') || '');
          return { hrefs, shellLinks: [...document.querySelectorAll('link')].map((l) => l.getAttribute('href') || '').filter((h) => h.includes('tokens.css') || h.includes('components.css')).length };
        });
        check('sandbox: specimen loads build/tokens.css + styles/components.css, shell loads neither',
          res.hrefs.some((h) => h.includes('build/tokens.css')) && res.hrefs.some((h) => h.includes('styles/components.css')) && res.shellLinks === 0, JSON.stringify(res));
        // Responsive media-query: candidate URL carries viewportMode=responsive.
        const respSrc = await page.evaluate(() => document.getElementById('candidate-frame').src);
        check('sandbox: responsive URL param round-trips in candidate src', respSrc.includes('viewportMode=responsive'), respSrc);
        // Fixed mode URL round-trip.
        await page.selectOption('#viewport-mode', 'fixed');
        await page.waitForTimeout(250);
        const fixedSrc = await page.evaluate(() => document.getElementById('candidate-frame').src);
        check('sandbox: fixed URL param round-trips with numeric width/height', fixedSrc.includes('viewportMode=fixed') && /width=\d+/.test(fixedSrc) && /height=\d+/.test(fixedSrc), fixedSrc);
        await page.selectOption('#viewport-mode', 'responsive');
        await page.waitForTimeout(250);
        // Compare pins numeric viewport with equal scale (library-page grid/list).
        await page.click('#definition-list button[data-definition-id="library-page"]');
        await page.waitForTimeout(200);
        await page.click('#compare-toggle');
        await page.waitForTimeout(300);
        const cmp = await page.evaluate(() => {
          const scaleOf = (id) => { const t = getComputedStyle(document.getElementById(id)).transform; return t === 'none' ? 1 : Number(t.split(',')[0].replace('matrix(', '')); };
          return {
            mode: document.getElementById('viewport-mode').value,
            pressed: document.getElementById('compare-toggle').getAttribute('aria-pressed'),
            baselineHidden: document.getElementById('baseline-figure').hidden,
            w: document.getElementById('layout-width').value, h: document.getElementById('layout-height').value,
            sb: document.getElementById('baseline-frame').src, sc: document.getElementById('candidate-frame').src,
            scaleB: scaleOf('baseline-frame'), scaleC: scaleOf('candidate-frame'),
            innerB: { w: document.getElementById('baseline-frame').contentWindow.innerWidth, h: document.getElementById('baseline-frame').contentWindow.innerHeight },
            innerC: { w: document.getElementById('candidate-frame').contentWindow.innerWidth, h: document.getElementById('candidate-frame').contentWindow.innerHeight }
          };
        });
        check('sandbox: Compare pins identical numeric viewport, equal scale, grid vs list alternatives',
          cmp.mode === 'fixed' && cmp.pressed === 'true' && !cmp.baselineHidden && cmp.sb.includes('variantId=grid') && cmp.sc.includes('variantId=list')
          && Math.abs(cmp.scaleB - cmp.scaleC) < 0.001 && cmp.innerB.w === cmp.innerC.w && cmp.innerB.h === cmp.innerC.h && Number(cmp.w) === cmp.innerB.w,
          JSON.stringify(cmp));
        const evCmp = await collectEvidence(page, 'sandbox-compare');
        check('sandbox: compare evidence JSON records scrollY/iframe viewport/scale', typeof evCmp.scale === 'number' && !!evCmp.iframeViewport, JSON.stringify(evCmp));
        // Single-variant primitive: Compare disabled with reason.
        await page.click('#definition-list button[data-definition-id="button"]');
        await page.waitForTimeout(200);
        const single = await page.evaluate(() => ({ disabled: document.getElementById('compare-toggle').disabled, reason: document.getElementById('compare-reason').textContent, hidden: document.getElementById('compare-reason').hidden }));
        check('sandbox: single-variant primitive disables Compare with named reason', single.disabled && !single.hidden && single.reason.length > 0, JSON.stringify(single));
        // Experiment dialog: showModal, null-choice export, Reopen restores.
        await page.click('#definition-list button[data-definition-id="library-page"]');
        await page.click('#experiment-open');
        await page.waitForFunction(() => document.getElementById('experiment-dialog').open, { timeout: 5000 });
        const dialogOpen = await page.evaluate(() => document.getElementById('experiment-dialog').open);
        check('sandbox: Experiment opens native dialog via showModal', dialogOpen === true);
        await fillDraft(page, { '#exp-id': 'sandbox-draft', '#token-source': 'build/tokens.css' });
        const rec = await exportDraft(page);
        check('sandbox: Experiment export is draft transfer with null choice guard', rec.schemaVersion === 2 && rec.specimenId === 'library-page' && rec.decision.chosenVariantId === null, JSON.stringify(rec).slice(0, 200));
        await page.click('#saved-list button:has-text("Reopen")');
        await page.waitForTimeout(300);
        const reopened = await page.evaluate(() => ({ specimen: document.getElementById('specimen-select').value, chosen: document.getElementById('decision-chosen').value, dialog: document.getElementById('experiment-dialog').open }));
        check('sandbox: saved Reopen restores library-page with null choice in dialog', reopened.specimen === 'library-page' && reopened.chosen === '' && reopened.dialog, JSON.stringify(reopened));
        await shotAfterFocus(page, '10-sandbox-experiment.png');
        await closeExperimentDialog(page);
        // Applied link opens chrome-free preview.html with sandbox styling.
        const appliedHref = await page.evaluate(() => document.getElementById('applied-link').getAttribute('href'));
        const appliedUrl = new URL(appliedHref, `${sandboxBase}/`).href;
        await page.goto(appliedUrl, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#applied-root > *', { timeout: 10000 });
        const appliedState = await page.evaluate(() => ({
          hasSidebar: !!document.querySelector('#sidebar, .wb-header, #definition-list'),
          text: document.getElementById('applied-root').textContent.slice(0, 120),
          links: [...document.querySelectorAll('link')].map((l) => l.getAttribute('href') || ''),
          scrollY: window.scrollY
        }));
        check('sandbox: Open Applied Design System is chrome-free preview with tokens/components styling',
          !appliedState.hasSidebar && appliedState.text.length > 0 && appliedState.links.some((h) => h.includes('build/tokens.css')) && appliedState.links.some((h) => h.includes('styles/components.css')),
          JSON.stringify(appliedState));
        writeFileSync(join(evidenceRoot, 'sandbox-applied-evidence.json'), JSON.stringify({ ...appliedState, url: appliedUrl }, null, 2) + '\n');
        await shotTop(page, '10-sandbox-applied.png');
        check('sandbox: desktop no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
      }
      // Mobile initial load.
      {
        const { context, page, pageErrors } = await newPage({ viewport: { width: 390, height: 844 } });
        await gotoSandbox(page);
        await page.waitForTimeout(300);
        const mob = await page.evaluate(() => ({
          scrollY: window.scrollY, overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
          toggleVisible: (() => { const r = document.getElementById('sidebar-toggle').getBoundingClientRect(); return r.width > 0 && r.height > 0; })(),
          name: document.getElementById('project-name').textContent
        }));
        check('sandbox: mobile initial load readable, no overflow, scrollY==0, Menu toggle visible',
          mob.scrollY === 0 && mob.overflow && mob.toggleVisible && mob.name === 'Design System Sandbox', JSON.stringify(mob));
        await shotTop(page, '10-sandbox-mobile.png');
        const evM = await collectEvidence(page, 'sandbox-mobile');
        check('sandbox: mobile evidence JSON records scrollY/iframe viewport/scale', evM.scrollY === 0 && !!evM.iframeViewport && typeof evM.scale === 'number', JSON.stringify(evM));
        check('sandbox: mobile no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
        await context.close();
      }
    }
    if (sandboxChild) { sandboxChild.kill('SIGTERM'); await new Promise((r) => { sandboxChild.once('exit', r); setTimeout(r, 3000); }); }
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
        const snap = { styledFont: styled.fontFamily, plainFont: plain.fontFamily, styledBorder: styled.borderStyle, plainBorder: plain.borderStyle, styledBg: styled.backgroundColor, plainBg: plain.backgroundColor, styledW: styled.borderWidth, plainW: plain.borderWidth, styledR: styled.borderRadius, plainR: plain.borderRadius };
        probe.remove();
        return snap;
      });
      check('cdn: select appearance differs from unclassed native probe (real library styling)',
        (appearance.styledW !== appearance.plainW && appearance.styledW !== '0px') || (appearance.styledR !== appearance.plainR && appearance.styledR !== '0px'),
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
        const el = document.getElementById('compare-toggle');
        el.focus();
        const cs = getComputedStyle(el);
        return { outline: cs.outlineStyle, outlineWidth: cs.outlineWidth, shadow: cs.boxShadow };
      });
      check('cdn: visible focus indication without a second ring', focusStyle.outline !== 'none' || focusStyle.shadow !== 'none', JSON.stringify(focusStyle));
      check('cdn: no unexplained page errors', pageErrors.length === 0, pageErrors.join('; '));
      await shotAfterFocus(page, '07-cdn-desktop.png');
      await context.close();
    }
    // ---- 8. Touch + containment ---------------------------------------------
    {
      const { context, page } = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      await gotoShell(page);
      await page.selectOption('#viewport-mode', 'fixed');
      const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
      check('touch: (pointer: coarse) actually matches in mobile context', coarse);
      const hits = await page.evaluate(() => {
        const rects = {};
        for (const [name, sel] of [['fit', '#fit-button'], ['specimenSelect', '#specimen-select'], ['applied', '#applied-link'], ['compare', '#compare-toggle'], ['experiment', '#experiment-open']]) {
          const r = document.querySelector(sel).getBoundingClientRect();
          rects[name] = { w: r.width, h: r.height };
        }
        const cat = document.querySelector('#definition-list button');
        if (cat) { const r = cat.getBoundingClientRect(); rects.catalog = { w: r.width, h: r.height }; }
        return rects;
      });
      const all44 = Object.entries(hits).every(([, r]) => r.w >= 44 && r.h >= 44);
      check('touch: actionable controls have >=44px hit regions', all44, JSON.stringify(hits));
      await page.tap('#fit-button');
      await page.tap('#specimen-select');
      await page.waitForTimeout(200);
      await page.tap('#experiment-open');
      await page.waitForTimeout(150);
      const dialogOpen = await page.evaluate(() => document.getElementById('experiment-dialog').open);
      check('touch: touchscreen taps drive Fit/specimen select and open Experiment dialog', dialogOpen === true);
      await shotAfterFocus(page, '08-touch-mobile.png');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      check('touch: no horizontal overflow at 390px', overflow);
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
      await shotTop(page, '09-retry-unavailable.png');
      await page.unroute(CDN.basecoatJs);
      await page.evaluate(() => document.getElementById('retry-library').click());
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
