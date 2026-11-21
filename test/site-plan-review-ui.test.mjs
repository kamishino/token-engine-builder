/* global document: readonly, window: readonly, getComputedStyle: readonly */
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { syncSkillPackages } from '../scripts/build-engine.mjs';
import { startSitemapReview } from '../src/skills/kami-design-site-plan/scripts/lib/review-server.ts';
import { scaffoldReviewWorkspace } from '../src/skills/kami-design-site-plan/scripts/lib/review-workspace.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Staged installable package: syncSkillPackages injects the shared UI resources. */
function stagedPackageRoot() {
  const root = mkdtempSync(join(tmpdir(), 'review-pkg-'));
  syncSkillPackages(join(repoRoot, 'src', 'skills'), join(root, 'stage'), [
    'kami-design-site-plan',
  ]);
  return { root, packageRoot: join(root, 'stage', 'kami-design-site-plan') };
}

const staged = stagedPackageRoot();
after(() => rmSync(staged.root, { recursive: true, force: true }));
const PACKAGE_ROOT = staged.packageRoot;

const PAGES = [
  {
    id: 'home',
    label: 'Home — entry point with a deliberately overlong label that must wrap inside its card',
    type: 'landing',
    required: true,
    reason: 'Entry',
  },
  {
    id: 'branch',
    label: 'Branch',
    type: 'listing',
    parentId: 'home',
    required: true,
    reason: 'Groups',
  },
  {
    id: 'leaf-a',
    label: 'Leaf A',
    type: 'detail',
    parentId: 'branch',
    required: true,
    reason: 'First child',
  },
  {
    id: 'leaf-b',
    label: 'Leaf B optional',
    type: 'detail',
    parentId: 'branch',
    required: false,
    reason: 'Second child',
  },
  {
    id: 'deep-1',
    label: 'Deep 1',
    type: 'detail',
    parentId: 'leaf-a',
    required: false,
    reason: 'Depth',
  },
  {
    id: 'deep-2',
    label: 'Deep 2',
    type: 'detail',
    parentId: 'deep-1',
    required: false,
    reason: 'Depth',
  },
  {
    id: 'deep-3',
    label: 'Deep 3',
    type: 'detail',
    parentId: 'deep-2',
    required: false,
    reason: 'Depth',
  },
  {
    id: 'deep-4',
    label: 'Deep 4',
    type: 'detail',
    parentId: 'deep-3',
    required: false,
    reason: 'Depth',
  },
  {
    id: 'outside',
    label: 'Outside provider with markup-looking <b>label</b> & entities',
    type: 'external boundary',
    parentId: 'home',
    required: true,
    reason: 'Provider',
    external: 'Card provider',
  },
  {
    id: 'second',
    label: 'Second root',
    type: 'about',
    required: false,
    reason: 'Independent peer',
  },
];

const FLOWS = [
  {
    id: 'buy',
    label: 'Buy',
    goal: 'Convert',
    success: 'Paid',
    pageIds: ['home', 'branch', 'leaf-a', 'home'],
  },
];

function fixturePlan() {
  const root = mkdtempSync(join(tmpdir(), 'review-ui-plan-'));
  const doc = {
    kind: 'website-plan',
    schemaVersion: 1,
    title: 'UI proof',
    entry: 'home',
    pages: PAGES,
    flows: FLOWS,
    trialPageIds: ['home'],
  };
  const planPath = join(root, 'site-plan.md');
  writeFileSync(
    planPath,
    `# UI proof\n\n\`\`\`json\n${JSON.stringify(doc, null, 2)}\n\`\`\`\n`,
    'utf8',
  );
  return { root, planPath };
}

async function scaffoldUiReview() {
  const fixture = fixturePlan();
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: join(fixture.root, 'hub'),
    name: 'ui',
    packageRoot: PACKAGE_ROOT,
  });
  return { fixture, review };
}

async function launch() {
  const browser = await chromium.launch();
  return browser;
}

test('review shell has one Header Main Aside Footer landmark and no body overflow', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    await page.goto(pathToFileURL(review.htmlPath).href);
    assert.equal(await page.locator('header.review-header').count(), 1);
    assert.equal(await page.locator('main#review-main').count(), 1);
    assert.equal(await page.locator('aside.review-inspector').count(), 1);
    assert.equal(await page.locator('footer.review-footer').count(), 1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    assert.ok(overflow, `no body-wide overflow at ${viewport.width}`);
    if (viewport.width > 900) {
      const main = await page.locator('main#review-main').boundingBox();
      const aside = await page.locator('aside.review-inspector').boundingBox();
      assert.ok(
        main && aside && aside.x >= main.x + main.width,
        'aside is right of main on desktop',
      );
    }
    await page.close();
  }
});

test('vertical outline indents one step per depth and aligns siblings', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(review.htmlPath).href);
  const indent = await page.evaluate(() =>
    getComputedStyle(document.body).getPropertyValue('--review-component-hierarchy-indent').trim(),
  );
  assert.equal(indent, '24px');
  const xs = await page.evaluate(() => {
    const at = (id) => {
      const card = document.querySelector(`#app [data-page="${id}"]`);
      return card ? card.getBoundingClientRect().x : -1;
    };
    return {
      branch: at('branch'),
      leafA: at('leaf-a'),
      leafB: at('leaf-b'),
      deep4: at('deep-4'),
      second: at('second'),
      home: at('home'),
    };
  });
  assert.ok(xs.branch > xs.home, 'child starts right of parent');
  assert.equal(xs.leafA, xs.leafB, 'siblings share x-start');
  assert.ok(Math.abs(xs.leafA - xs.branch - 24) < 2, 'one level adds the indent token');
  assert.ok(xs.deep4 > xs.leafA + 24 * 2, 'depth accumulates');
  assert.equal(xs.second, xs.home, 'independent roots share depth zero');
  const outlineCount = await page.locator('#app ul.outline-tree').count();
  assert.equal(outlineCount, 1);
});

test('horizontal map places children right of parents with orthogonal connectors', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${pathToFileURL(review.htmlPath).href}#orientation=horizontal`);
  await page.waitForSelector('#app .hmap');
  await page.waitForFunction(() => document.querySelectorAll('#app .hwires path').length > 0);
  const geometry = await page.evaluate(() => {
    const at = (id) => document.querySelector(`#app [data-page="${id}"]`).getBoundingClientRect();
    const branch = at('branch');
    const leafA = at('leaf-a');
    const leafB = at('leaf-b');
    return {
      childRightOfParent: leafA.x >= branch.x + branch.width,
      siblingsOrdered: leafB.y > leafA.y,
      diagonals: [...document.querySelectorAll('#app .hwires path')].map((p) =>
        p.getAttribute('d'),
      ),
    };
  });
  assert.ok(geometry.childRightOfParent, 'child card is right of its parent');
  assert.ok(geometry.siblingsOrdered, 'siblings stay ordered vertically');
  assert.ok(geometry.diagonals.length > 0, 'connectors drawn');
  assert.ok(
    geometry.diagonals.every((d) => /^[M\d\s.\-HV]+$/.test(d)),
    'orthogonal paths only',
  );
});

test('selection collapse and orientation survive switches and deep links', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(review.htmlPath).href);
  await page.locator('#app [data-page="leaf-a"]').first().click();
  await page.waitForSelector('#app [data-page="leaf-a"][aria-current="true"]');
  await page.locator('input[name="sitemap-orientation"][value="horizontal"]').check();
  await page.waitForSelector('#app .hmap');
  assert.ok((await page.locator('#app .is-journey').count()) === 0, 'no journey selected yet');
  const selectedStill = await page
    .locator('#app [data-page="leaf-a"][aria-current="true"]')
    .count();
  assert.equal(selectedStill, 1, 'selection survives orientation switch');
  await page.goto(`${pathToFileURL(review.htmlPath).href}#page=deep-4`);
  await page.waitForSelector('#app [data-page="deep-4"][aria-current="true"]');
  const deepVisible = await page.locator('#app [data-page="deep-4"]').isVisible();
  assert.ok(deepVisible, 'deep link reveals the collapsed descendant');
  await page.goBack();
  await page.waitForSelector('#app .hmap');
});

test('journey selection highlights member nodes', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${pathToFileURL(review.htmlPath).href}#flow=buy`);
  await page.waitForSelector('#app .node.is-journey');
  const count = await page.locator('#app .node.is-journey').count();
  assert.ok(count >= 3, `journey highlights member nodes, found ${count}`);
});

test('offline snapshot works with network blocked and download round-trips', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route(/^https?:\/\//, (route) => route.abort());
  await page.goto(`${pathToFileURL(review.htmlPath).href}#orientation=horizontal`);
  await page.waitForSelector('#app .hmap');
  await page.waitForFunction(() => document.querySelectorAll('#app .hwires path').length > 0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#action-download-html').click(),
  ]);
  const saved = join(fixture.root, 'roundtrip.html');
  await download.saveAs(saved);
  assert.ok(existsSync(saved));
});

test('appearance edits validate inline, gate save, and reach computed styles', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(review.htmlPath).href);
  const inspectorWidth = await page.evaluate(() =>
    getComputedStyle(document.body)
      .getPropertyValue('--review-component-shell-inspector-width')
      .trim(),
  );
  assert.equal(inspectorWidth, '336px');
  const radiusBefore = await page
    .locator('#app .review-button.secondary')
    .first()
    .evaluate((node) => getComputedStyle(node).borderRadius);
  const radiusInput = page.locator('aside details summary:has-text("Appearance")');
  await radiusInput.click();
  const input = page
    .locator('#appearance-primitive\\.dimension\\.radius, input[id$="radius"]')
    .first();
  await input.fill('0');
  await page.waitForFunction(() => !document.querySelector('#draft-state').hidden);
  const radiusAfter = await page
    .locator('#app .review-button.secondary')
    .first()
    .evaluate((node) => getComputedStyle(node).borderRadius);
  assert.notEqual(radiusBefore, radiusAfter, 'token override reaches computed styles');
  await input.fill('99');
  await page.waitForSelector('#primitive\\.dimension\\.radius-error:not([hidden])');
  const invalidState = await page.evaluate(() => ({
    message: document.getElementById('primitive.dimension.radius-error')?.textContent ?? '',
    saveDisabled: document.getElementById('action-save')?.disabled ?? false,
    exportDisabled: document.getElementById('action-export')?.disabled ?? false,
  }));
  assert.match(invalidState.message, /needs 0–12 px/);
  assert.ok(invalidState.saveDisabled, 'invalid input gates Save');
  assert.ok(invalidState.exportDisabled, 'invalid input gates Export');
});

test('live save adopts committed state in place and supports repeated saves', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const server = await startSitemapReview({ root: review.root });
  t.after(() => server.close());
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(server.url);
  await page.locator('aside details summary:has-text("Appearance")').click();
  const input = page.locator('input[id$="radius"]').first();
  await input.fill('10');
  await page.waitForFunction(() => !document.querySelector('#draft-state').hidden);

  let release;
  const gate = new Promise((resolveRelease) => {
    release = resolveRelease;
  });
  await page.route('**/api/save', async (route) => {
    await gate;
    await route.continue();
  });
  await input.focus();
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    'appearance-primitive.dimension.radius',
    'editor focused before save',
  );
  await page.evaluate(() => document.getElementById('action-save').click());
  await page.waitForFunction(
    () => document.querySelector('#actions-live')?.getAttribute('aria-busy') === 'true',
  );
  const busy = await page.evaluate(() => ({
    inspectorInert: document.querySelector('[data-review-part="inspector"]')?.hasAttribute('inert'),
    saveDisabled: document.getElementById('action-save')?.disabled,
  }));
  assert.equal(busy.inspectorInert, true, 'editing pauses during save');
  assert.equal(busy.saveDisabled, true, 'duplicate save is blocked');
  release();
  await page.waitForFunction(() => !document.querySelector('#save-outcome').hidden);
  const firstOutcome = await page.locator('#save-outcome').textContent();
  assert.match(firstOutcome || '', /Saved/);

  await page.waitForFunction(
    () => document.activeElement?.id === 'appearance-primitive.dimension.radius',
  );
  const afterFirst = await page.evaluate(() => ({
    value: document.querySelector('input[id$="radius"]')?.value,
    radius: getComputedStyle(document.querySelector('#app .review-button.secondary')).borderRadius,
    focus: document.activeElement?.id,
    bannerVisible: !document.getElementById('live-banner').hidden,
    busy: document.querySelector('#actions-live')?.hasAttribute('aria-busy'),
    reviewCss: document.getElementById('sitemap-token-css')?.textContent ?? '',
    inspectorInert: document.querySelector('[data-review-part="inspector"]')?.hasAttribute('inert'),
    actionsInert: document.getElementById('actions-live')?.hasAttribute('inert'),
  }));
  assert.equal(afterFirst.value, '10', 'saved value stays visible');
  assert.equal(afterFirst.radius, '10px', 'saved token CSS applies immediately');
  assert.equal(afterFirst.inspectorInert, false, 'editing unlocks after save');
  assert.equal(afterFirst.actionsInert, false, 'save actions unlock after save');
  assert.equal(
    afterFirst.focus,
    'appearance-primitive.dimension.radius',
    'editor focus is preserved',
  );
  assert.equal(afterFirst.bannerVisible, false, 'own save is not reported as external conflict');
  assert.equal(afterFirst.busy, false, 'busy state is released');
  assert.match(afterFirst.reviewCss, /--review-primitive-dimension-radius/);

  const primitive = join(
    review.root,
    'src',
    'styles',
    'neutral-light',
    'tokens',
    'primitive',
    'base.tokens.json',
  );
  const persisted = JSON.parse(readFileSync(primitive, 'utf8'));
  assert.deepEqual(persisted.primitive.dimension.radius.$value, { value: 10, unit: 'px' });

  await input.fill('11');
  await page.waitForFunction(() => !document.querySelector('#draft-state').hidden);
  await page.locator('#action-save').click();
  await page.waitForFunction((previous) => {
    const text = document.querySelector('#save-outcome')?.textContent ?? '';
    return /Saved/.test(text) && text !== previous;
  }, firstOutcome);
  const secondValue = await page.evaluate(
    () => document.querySelector('input[id$="radius"]')?.value,
  );
  assert.equal(secondValue, '11', 'second save succeeds without reloading');
});

test('an external presentation change warns while a draft is dirty', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const server = await startSitemapReview({ root: review.root });
  t.after(() => server.close());
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(server.url);
  await page.locator('aside details summary:has-text("Appearance")').click();
  const input = page.locator('input[id$="radius"]').first();
  await input.fill('11');
  await page.waitForFunction(() => !document.querySelector('#draft-state').hidden);

  // Another client saves while this page holds a dirty draft.
  const current = await page.evaluate(() => {
    const payload = JSON.parse(document.getElementById('sitemap-presentation').textContent);
    return { revision: payload.reviewRevision, pageTypes: payload.pageTypes };
  });
  const base = `http://127.0.0.1:${new URL(server.url).port}`;
  const { token } = await (await fetch(`${base}/session`)).json();
  const external = await fetch(`${base}/api/save`, {
    method: 'POST',
    headers: {
      Origin: base,
      'Content-Type': 'application/json',
      'X-Review-Token': token,
    },
    body: JSON.stringify({
      baseRevision: current.revision,
      selectedStyle: 'neutral-light',
      tokenEdits: [
        {
          style: 'neutral-light',
          path: 'primitive.dimension.radius',
          $type: 'dimension',
          $value: { value: 7, unit: 'px' },
        },
      ],
      pageTypes: current.pageTypes,
    }),
  });
  assert.equal(external.status, 200);

  await page.waitForFunction(() => !document.getElementById('live-banner').hidden);
  const state = await page.evaluate(() => ({
    banner: document.getElementById('live-banner')?.textContent ?? '',
    draftVisible: !document.getElementById('draft-state').hidden,
    value: document.querySelector('input[id$="radius"]')?.value,
  }));
  assert.match(state.banner, /changed elsewhere/);
  assert.equal(state.draftVisible, true, 'dirty draft survives an external change');
  assert.equal(state.value, '11', 'unsaved edit is retained');
});

test('authored document owns the shell and Basecoat tabs drive the views', async (t) => {
  const { fixture, review } = await scaffoldUiReview();
  t.after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const browser = await launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(review.htmlPath).href);
  // The static document ships the controls; the binder only wires them.
  const staticState = await page.evaluate(() => ({
    templates: document.querySelectorAll('body > template[id^="review-"]').length,
    basecoatTabs: document.querySelectorAll('#app.tabs.kami-review-views [role="tab"]').length,
    appDisplay: getComputedStyle(document.getElementById('app')).display,
  }));
  assert.ok(staticState.templates >= 7, 'item templates survive the framing transplant');
  assert.equal(staticState.basecoatTabs, 3);
  assert.equal(staticState.appDisplay, 'block', 'local rule keeps the shell layout');
  // Basecoat's controller owns roving focus and panel visibility.
  await page.locator('#tab-sitemap').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.activeElement?.id === 'tab-types');
  await page.waitForFunction(() => !document.getElementById('review-panel-types').hidden);
  assert.equal(await page.locator('#tab-types').getAttribute('aria-selected'), 'true');
  await page.keyboard.press('End');
  await page.waitForFunction(() => document.activeElement?.id === 'tab-journeys');
  assert.equal(await page.locator('#tab-journeys').getAttribute('aria-selected'), 'true');
  // The bound view state follows the tabs into the hash.
  const hash = await page.evaluate(() => window.location.hash);
  assert.equal(hash, '#view=journeys');
  // A deep link restores the tab and panel.
  await page.goto(`${pathToFileURL(review.htmlPath).href}#view=types&type=landing`);
  await page.waitForFunction(
    () => document.getElementById('tab-types').getAttribute('aria-selected') === 'true',
  );
  assert.equal(await page.locator('#review-panel-types').isVisible(), true);
});
