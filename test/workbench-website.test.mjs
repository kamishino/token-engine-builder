import assert from 'node:assert/strict';
import test from 'node:test';
import { bindWebsitePlan } from '../src/skills/kami-design-prototype/assets/scaffold/components/website.js';

const render = () => ({ destroy() {} });

function plan(overrides = {}) {
  return {
    kind: 'website-plan',
    schemaVersion: 1,
    title: 'Example site',
    entry: 'home',
    pages: [
      { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
      {
        id: 'listing',
        label: 'Listing',
        type: 'listing',
        parentId: 'home',
        required: true,
        reason: 'Browse',
      },
    ],
    flows: [{ id: 'browse', label: 'Browse', pageIds: ['home', 'listing'], success: 'Sees items' }],
    trialPageIds: ['home', 'listing'],
    planRevision: 'abc',
    ...overrides,
  };
}

test('bindWebsitePlan binds renderers to plan metadata for a style trial', () => {
  const website = bindWebsitePlan(plan(), {
    stage: 'style-trial',
    renderers: { home: render, listing: render },
    createState: () => ({ cart: [] }),
  });
  assert.equal(website.title, 'Example site');
  assert.equal(website.entry, 'home');
  assert.equal(website.stage, 'style-trial');
  assert.equal(website.pages.find((page) => page.id === 'home').render, render);
  assert.equal(website.pages.find((page) => page.id === 'listing').render, render);
  assert.deepEqual(website.trialPageIds, ['home', 'listing']);
});

test('a style trial requires every representative page and no others', () => {
  assert.throws(
    () => bindWebsitePlan(plan(), { stage: 'style-trial', renderers: { home: render } }),
    /representative trial page "listing" has no renderer/,
  );
  const withOptional = plan({
    pages: [
      { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
      { id: 'about', label: 'About', type: 'about', required: false, reason: 'Trust' },
    ],
    flows: [],
    trialPageIds: ['home'],
  });
  assert.throws(
    () =>
      bindWebsitePlan(withOptional, {
        stage: 'style-trial',
        renderers: { home: render, about: render },
      }),
    /renderer "about" is outside the representative trial set/,
  );
});

test('bindWebsitePlan refuses an unknown renderer id', () => {
  assert.throws(
    () =>
      bindWebsitePlan(plan(), {
        stage: 'style-trial',
        renderers: { home: render, ghost: render },
      }),
    /Invalid website: renderer "ghost" is not a page in the plan/,
  );
});

test('bindWebsitePlan refuses a renderer on an external boundary', () => {
  const site = plan({
    pages: [
      { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
      {
        id: 'pay',
        label: 'Pay',
        type: 'external boundary',
        parentId: 'home',
        required: true,
        reason: 'Provider',
        external: 'Provider side',
      },
    ],
    flows: [],
    trialPageIds: ['home'],
  });
  assert.throws(
    () => bindWebsitePlan(site, { stage: 'style-trial', renderers: { home: render, pay: render } }),
    /external boundary "pay" cannot have a renderer/,
  );
});

test('bindWebsitePlan requires a rendered entry and a valid stage', () => {
  assert.throws(
    () => bindWebsitePlan(plan(), { stage: 'style-trial', renderers: {} }),
    /entry page "home" must have a renderer/,
  );
  assert.throws(
    () => bindWebsitePlan(plan(), { stage: 'draft', renderers: { home: render } }),
    /stage must be "style-trial" or "website-overview"/,
  );
  assert.throws(
    () => bindWebsitePlan(undefined, { stage: 'style-trial' }),
    /a validated website plan is required/,
  );
});

test('a completed overview requires every required internal page to render', () => {
  assert.throws(
    () => bindWebsitePlan(plan(), { stage: 'website-overview', renderers: { home: render } }),
    /required internal page "listing" has no renderer for a complete overview/,
  );
  assert.doesNotThrow(() =>
    bindWebsitePlan(plan(), {
      stage: 'website-overview',
      renderers: { home: render, listing: render },
    }),
  );
});

test('an overview also requires flow destinations to render', () => {
  const site = plan({
    pages: [
      { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
      {
        id: 'cart',
        label: 'Cart',
        type: 'cart',
        parentId: 'home',
        required: false,
        reason: 'Optional',
      },
      {
        id: 'pay',
        label: 'Pay',
        type: 'external boundary',
        parentId: 'home',
        required: true,
        reason: 'Provider',
        external: 'Provider side',
      },
    ],
    flows: [{ id: 'buy', label: 'Buy', pageIds: ['home', 'cart', 'pay'], success: 'Ordered' }],
    trialPageIds: ['home'],
  });
  assert.throws(
    () => bindWebsitePlan(site, { stage: 'website-overview', renderers: { home: render } }),
    /flow "buy" includes page "cart" with no renderer/,
  );
});

test('prototype property names are not bound as renderers', () => {
  const site = plan({
    pages: [{ id: 'constructor', label: 'Home', type: 'landing', required: true, reason: 'Entry' }],
    entry: 'constructor',
    flows: [],
    trialPageIds: ['constructor'],
  });
  assert.throws(
    () => bindWebsitePlan(site, { stage: 'style-trial', renderers: {} }),
    /entry page "constructor" must have a renderer/,
  );
  const bound = bindWebsitePlan(site, { stage: 'style-trial', renderers: { constructor: render } });
  assert.equal(bound.pages[0].render, render);
});
