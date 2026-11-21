import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseWebsitePlan,
  summarizeWebsitePlan,
  websitePlanMetadata,
} from '../src/shared/website-plan.ts';

const VALID = {
  kind: 'website-plan',
  schemaVersion: 1,
  title: 'Example site',
  entry: 'home',
  pages: [
    {
      id: 'home',
      label: 'Home',
      type: 'landing',
      required: true,
      reason: 'Start the journey',
      params: { tab: 'latest' },
    },
    {
      id: 'detail',
      label: 'Detail',
      type: 'detail',
      parentId: 'home',
      required: true,
      reason: 'Assess one item',
    },
  ],
  flows: [
    {
      id: 'browse',
      label: 'Browse',
      pageIds: ['home', 'detail'],
      success: 'Sees the detail',
      requiredStates: ['unknown item'],
    },
  ],
  trialPageIds: ['home'],
};

function doc(block, { crlf = false, bom = false } = {}) {
  const json = typeof block === 'string' ? block : JSON.stringify(block, null, 2);
  const text = `# Plan\n\nNarrative.\n\n\`\`\`json\n${json}\n\`\`\`\n`;
  const body = crlf ? text.replace(/\n/g, '\r\n') : text;
  return bom ? `\uFEFF${body}` : body;
}

function rejects(markdown, pattern) {
  assert.throws(
    () => parseWebsitePlan(markdown, 'plan.md'),
    (error) =>
      /^Invalid website plan: plan\.md: /.test(error.message) && pattern.test(error.message),
  );
}

test('parseWebsitePlan accepts one typed block with LF, CRLF and a BOM', () => {
  for (const options of [{}, { crlf: true }, { bom: true }, { crlf: true, bom: true }]) {
    const plan = parseWebsitePlan(doc(VALID, options), 'plan.md');
    assert.equal(plan.title, 'Example site');
    assert.equal(plan.pages[0].params?.tab, 'latest');
    assert.deepEqual(plan.trialPageIds, ['home']);
  }
});

test('parseWebsitePlan ignores other fenced blocks', () => {
  const markdown = `# Plan\n\n\`\`\`text\ndiagram\n\`\`\`\n\n\`\`\`json\n${JSON.stringify(VALID)}\n\`\`\`\n`;
  assert.equal(parseWebsitePlan(markdown, 'plan.md').entry, 'home');
});

test('parseWebsitePlan requires exactly one json block', () => {
  rejects('# Plan\n\nNo block here.\n', /no fenced json block/);
  rejects(`${doc(VALID)}\n\`\`\`json\n{}\n\`\`\`\n`, /2 fenced json blocks/);
  rejects(`# Plan\n\n\`\`\`json\n${JSON.stringify(VALID)}\n`, /unterminated json block/);
});

test('parseWebsitePlan refuses malformed JSON and wrong schema identity', () => {
  rejects(doc('{ not json'), /invalid JSON/);
  rejects(doc({ ...VALID, kind: 'site-plan' }), /kind must be "website-plan"/);
  rejects(doc({ ...VALID, schemaVersion: 2 }), /schemaVersion must be 1/);
});

test('parseWebsitePlan refuses renderer or state fields in source data', () => {
  rejects(doc({ ...VALID, stage: 'style-trial' }), /unsupported field "stage"/);
  rejects(
    doc({ ...VALID, pages: [{ ...VALID.pages[0], render: 'renderHome' }] }),
    /unsupported field "render"/,
  );
  rejects(doc({ ...VALID, createState: 'makeState' }), /unsupported field "createState"/);
});

test('parseWebsitePlan refuses duplicate and malformed ids', () => {
  rejects(
    doc({ ...VALID, pages: [VALID.pages[0], { ...VALID.pages[1], id: 'home' }] }),
    /duplicate page id "home"/,
  );
  rejects(doc({ ...VALID, pages: [{ ...VALID.pages[0], id: 'Home Page' }] }), /must be kebab-case/);
  rejects(
    doc({ ...VALID, flows: [VALID.flows[0], { ...VALID.flows[0], label: 'Again' }] }),
    /duplicate flow id "browse"/,
  );
});

test('parseWebsitePlan refuses unknown parents and cycles', () => {
  rejects(
    doc({ ...VALID, pages: [VALID.pages[0], { ...VALID.pages[1], parentId: 'missing' }] }),
    /unknown parent "missing"/,
  );
  rejects(
    doc({
      ...VALID,
      pages: [
        { ...VALID.pages[0], parentId: 'detail' },
        { ...VALID.pages[1], parentId: 'home' },
      ],
    }),
    /hierarchy cycle/,
  );
});

test('parseWebsitePlan refuses an invalid entry and unknown flow pages', () => {
  rejects(doc({ ...VALID, entry: 'missing' }), /entry names unknown page "missing"/);
  rejects(
    doc({ ...VALID, flows: [{ ...VALID.flows[0], pageIds: ['home', 'ghost'] }] }),
    /flow "browse" names unknown page "ghost"/,
  );
});

test('parseWebsitePlan refuses unusable trial sets', () => {
  rejects(doc({ ...VALID, trialPageIds: [] }), /trialPageIds must be a non-empty array/);
  rejects(
    doc({ ...VALID, trialPageIds: ['detail'] }),
    /trialPageIds must include the entry page "home"/,
  );
  rejects(doc({ ...VALID, trialPageIds: ['home', 'home'] }), /duplicate trial page id "home"/);
  rejects(doc({ ...VALID, trialPageIds: ['home', 'ghost'] }), /names unknown page "ghost"/);
});

test('parseWebsitePlan enforces the external-boundary and flow-page rules the template states', () => {
  const withExternal = {
    ...VALID,
    pages: [
      ...VALID.pages,
      {
        id: 'pay',
        label: 'Pay',
        type: 'checkout',
        required: true,
        reason: 'Provider',
        external: 'Card provider',
      },
    ],
  };
  rejects(doc({ ...withExternal, entry: 'pay' }), /entry page "pay" cannot be an external/);
  rejects(
    doc({ ...withExternal, trialPageIds: ['home', 'pay'] }),
    /trialPageIds must not include external boundary "pay"/,
  );
  rejects(
    doc({ ...VALID, flows: [{ ...VALID.flows[0], pageIds: [] }] }),
    /flow "browse" requires at least one page/,
  );
});

test('parseWebsitePlan refuses required field gaps', () => {
  rejects(
    doc({ ...VALID, pages: [{ ...VALID.pages[0], reason: '' }] }),
    /page "home" requires a reason/,
  );
  rejects(
    doc({ ...VALID, pages: [{ ...VALID.pages[0], required: 'yes' }] }),
    /requires a boolean required flag/,
  );
  rejects(
    doc({ ...VALID, pages: [{ ...VALID.pages[0], external: 'provider' }], flows: [] }),
    /external boundary that is not required|external boundary/,
  );
});

test('summarizeWebsitePlan reports counts, grouped types, flows and the trial set', () => {
  const plan = parseWebsitePlan(
    doc({
      kind: 'website-plan',
      schemaVersion: 1,
      title: 'Summary site',
      entry: 'home',
      pages: [
        { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' },
        { id: 'about', label: 'About', type: 'landing', required: true, reason: 'Trust' },
        { id: 'blog', label: 'Blog', type: 'listing', required: false, reason: 'Content' },
        {
          id: 'pay',
          label: 'Pay',
          type: 'checkout',
          required: true,
          reason: 'Provider',
          external: 'Card provider',
        },
      ],
      flows: [
        { id: 'browse', label: 'Browse', pageIds: ['home', 'about'], success: 'Sees about' },
        {
          id: 'buy',
          label: 'Buy',
          pageIds: ['home', 'pay'],
          success: 'Paid',
          requiredStates: ['card declined'],
        },
      ],
      trialPageIds: ['home', 'blog'],
    }),
    'plan.md',
  );
  assert.deepEqual(summarizeWebsitePlan(plan), {
    planRevision: websitePlanMetadata(plan).planRevision,
    title: 'Summary site',
    entry: 'home',
    pages: { total: 4, required: 2, optional: 1, external: 1 },
    requiredByType: [{ type: 'landing', pageIds: ['home', 'about'] }],
    externalPageIds: ['pay'],
    flows: [
      {
        id: 'browse',
        label: 'Browse',
        pageIds: ['home', 'about'],
        success: 'Sees about',
        requiredStates: [],
      },
      {
        id: 'buy',
        label: 'Buy',
        pageIds: ['home', 'pay'],
        success: 'Paid',
        requiredStates: ['card declined'],
      },
    ],
    trialPageIds: ['home', 'blog'],
  });
});
