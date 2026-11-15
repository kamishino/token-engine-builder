import assert from 'node:assert/strict';
import test from 'node:test';
import { validateWebsite } from '../src/skills/prototype-workbench/assets/scaffold/components/website.js';

const render = () => ({ destroy() {} });

function base(overrides = {}) {
  return {
    title: 'Example site',
    stage: 'website-overview',
    entry: 'home',
    pages: [
      { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry', render },
      {
        id: 'listing',
        label: 'Listing',
        type: 'listing',
        parentId: 'home',
        required: true,
        reason: 'Browse',
        render,
      },
    ],
    flows: [{ id: 'browse', label: 'Browse', pageIds: ['home', 'listing'], success: 'Sees items' }],
    ...overrides,
  };
}

test('validateWebsite accepts a complete website descriptor', () => {
  assert.equal(validateWebsite(base()).title, 'Example site');
});

test('validateWebsite refuses duplicate and malformed page ids', () => {
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [
            { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry', render },
            { id: 'home', label: 'Again', type: 'landing', required: true, reason: 'Dupe', render },
          ],
        }),
      ),
    /Invalid website: duplicate page id "home"/,
  );
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [
            {
              id: 'Home Page',
              label: 'Home',
              type: 'landing',
              required: true,
              reason: 'Entry',
              render,
            },
          ],
        }),
      ),
    /must be kebab-case/,
  );
});

test('validateWebsite refuses unknown parents and hierarchy cycles', () => {
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [
            { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry', render },
            {
              id: 'orphan',
              label: 'Orphan',
              type: 'detail',
              parentId: 'missing',
              required: true,
              reason: 'Orphan',
              render,
            },
          ],
        }),
      ),
    /unknown parent "missing"/,
  );
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [
            {
              id: 'home',
              label: 'Home',
              type: 'landing',
              parentId: 'listing',
              required: true,
              reason: 'Entry',
              render,
            },
            {
              id: 'listing',
              label: 'Listing',
              type: 'listing',
              parentId: 'home',
              required: true,
              reason: 'Browse',
              render,
            },
          ],
        }),
      ),
    /hierarchy cycle/,
  );
});

test('validateWebsite refuses a missing or unrenderable entry page', () => {
  assert.throws(() => validateWebsite(base({ entry: 'nope' })), /entry names unknown page "nope"/);
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [{ id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' }],
          flows: [],
        }),
      ),
    /entry page "home" must be rendered/,
  );
});

test('validateWebsite refuses conflicting external and rendered pages', () => {
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [
            { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry', render },
            {
              id: 'pay',
              label: 'Pay',
              type: 'payment',
              parentId: 'home',
              required: true,
              reason: 'Provider',
              render,
              external: 'Provider side',
            },
          ],
        }),
      ),
    /cannot be both rendered and an external boundary/,
  );
});

test('validateWebsite refuses unknown flow pages and duplicate flow ids', () => {
  assert.throws(
    () =>
      validateWebsite(
        base({ flows: [{ id: 'buy', label: 'Buy', pageIds: ['home', 'ghost'], success: 'Done' }] }),
      ),
    /flow "buy" names unknown page "ghost"/,
  );
  assert.throws(
    () =>
      validateWebsite(
        base({
          flows: [
            { id: 'buy', label: 'Buy', pageIds: ['home'], success: 'One' },
            { id: 'buy', label: 'Buy again', pageIds: ['home'], success: 'Two' },
          ],
        }),
      ),
    /duplicate flow id "buy"/,
  );
});

test('a completed overview requires every required internal page to render', () => {
  assert.throws(
    () =>
      validateWebsite(
        base({
          pages: [
            { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry', render },
            {
              id: 'cart',
              label: 'Cart',
              type: 'cart',
              parentId: 'home',
              required: true,
              reason: 'Review',
            },
          ],
          flows: [{ id: 'buy', label: 'Buy', pageIds: ['home', 'cart'], success: 'Ordered' }],
        }),
      ),
    /required internal page "cart" is neither rendered nor an external boundary/,
  );
});

test('a style trial may leave non-entry pages planned', () => {
  const website = base({ stage: 'style-trial' });
  website.pages[1] = {
    id: 'listing',
    label: 'Listing',
    type: 'listing',
    parentId: 'home',
    required: true,
    reason: 'Browse',
  };
  website.flows = [{ id: 'browse', label: 'Browse', pageIds: ['home'], success: 'Sees home' }];
  assert.equal(validateWebsite(website).stage, 'style-trial');
});
