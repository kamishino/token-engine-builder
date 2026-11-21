import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseWebsitePlan, websitePlanMetadata } from '../src/shared/website-plan.ts';
import {
  checkTokenEdit,
  computeReviewRevision,
  defaultPatternId,
  genericSketch,
  parseCommonPatterns,
  parsePageTypeDocument,
} from '../src/skills/kami-design-site-plan/scripts/lib/review-presentation.ts';
import {
  escapeXmlText,
  renderSitemapHtml,
  renderSitemapMm,
  SitemapReviewError,
} from '../src/skills/kami-design-site-plan/scripts/lib/review.ts';

const reviewDocument = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    '..',
    'src',
    'skills',
    'kami-design-site-plan',
    'assets',
    'sitemap-review',
    'workspace',
    'review-document.html',
  ),
  'utf8',
);

function assets() {
  return {
    css: '.a{}',
    js: '/*js*/',
    document: reviewDocument,
    sharedCss: '.b{}',
    vendorCss: '.c{}',
    vendorRuntime: '/*runtime*/',
    vendorTabs: '/*tabs*/',
  };
}

const PLAN = {
  kind: 'website-plan',
  schemaVersion: 1,
  title: 'Shops <b>demo</b>',
  entry: 'home',
  pages: [
    { id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Start' },
    { id: 'about', label: 'About', type: 'about', required: false, reason: 'Trust' },
    {
      id: 'pay',
      label: 'Pay',
      type: 'external boundary',
      parentId: 'home',
      required: true,
      reason: 'Provider',
      external: 'Card provider',
    },
  ],
  flows: [{ id: 'browse', label: 'Browse', pageIds: ['home'], success: 'Seen' }],
  trialPageIds: ['home'],
};

function doc(block) {
  return `# Plan\n\n\`\`\`json\n${JSON.stringify(block, null, 2)}\n\`\`\`\n`;
}

function presentation(overrides = {}) {
  const base = {
    shells: { 'neutral-light': 'shell', 'neutral-dark': 'shell', 'editorial-light': 'shell' },
    tokenCss: {
      'neutral-light': ':root{}',
      'neutral-dark': ':root{}',
      'editorial-light': ':root{}',
    },
    cssNames: {},
    selectedStyle: 'neutral-light',
    commonPatterns: { schemaVersion: 1, patterns: [] },
    pageTypes: { schemaVersion: 1, templates: [] },
    styleTokens: {},
    reviewRevision: 'r1',
  };
  return { ...base, ...overrides };
}

test('renderSitemapMm nests the forest with unique escaped ids', () => {
  const plan = websitePlanMetadata(parseWebsitePlan(doc(PLAN), 'plan.md'));
  const mm = renderSitemapMm(plan, '../plan.md');
  assert.match(mm, /^<map version="1\.0\.1">/);
  assert.ok(mm.trimEnd().endsWith('</map>'));
  assert.ok(mm.includes('TEXT="Shops &lt;b&gt;demo&lt;/b&gt;"'));
  assert.ok(mm.includes('TEXT="Home [home] &#xB7; landing &#xB7; required"'));
  assert.ok(mm.includes('external boundary'));
  const ids = [...mm.matchAll(/ID="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  assert.ok(ids.includes('page-home') && ids.includes('flow-browse-step-1'));
});

test('renderSitemapMm rejects unrepresentable characters naming the field', () => {
  const bad = structuredClone(PLAN);
  bad.pages[0].label = 'Bad\x01char';
  const plan = websitePlanMetadata(parseWebsitePlan(doc(bad), 'plan.md'));
  assert.throws(
    () => renderSitemapMm(plan, 'plan.md'),
    (error) => error instanceof SitemapReviewError && /node text/.test(error.message),
  );
});

test('escapeXmlText escapes markup and encodes astral characters by code point', () => {
  assert.equal(escapeXmlText('a<b>&"\'', 'f'), 'a&lt;b&gt;&amp;&quot;&apos;');
  assert.equal(escapeXmlText('😀', 'f'), '&#x1F600;');
});

test('parsePageTypeDocument accepts a valid document and rejects bad shapes', () => {
  const valid = {
    schemaVersion: 1,
    templates: [
      {
        type: 'landing',
        layout: 'stack',
        regions: [{ id: 'navigation', kind: 'navigation', label: 'Navigation', note: '' }],
      },
    ],
  };
  const parsed = parsePageTypeDocument(JSON.stringify(valid), 'test');
  assert.equal(parsed.templates.length, 1);
  for (const [json, pattern] of [
    [
      JSON.stringify({
        schemaVersion: 1,
        templates: [
          { type: 'a', layout: 'stack', regions: [] },
          { type: 'a', layout: 'stack', regions: [] },
        ],
      }),
      /duplicate type/,
    ],
    [
      JSON.stringify({
        schemaVersion: 1,
        templates: [{ type: 'a', layout: 'diagonal', regions: [] }],
      }),
      /layout/,
    ],
    [
      JSON.stringify({
        schemaVersion: 1,
        templates: [
          {
            type: 'a',
            layout: 'stack',
            regions: [{ id: 'Bad ID', kind: 'content', label: 'x', note: '' }],
          },
        ],
      }),
      /kebab-case/,
    ],
    [
      JSON.stringify({
        schemaVersion: 1,
        templates: [{ type: 'a', layout: 'stack', regions: [], extra: 1 }],
      }),
      /unknown field/,
    ],
    [JSON.stringify({ schemaVersion: 1, templates: [], extra: 1 }), /unknown field/],
  ]) {
    assert.throws(() => parsePageTypeDocument(json, 'test'), pattern);
  }
  const many = Array.from({ length: 101 }, (_, i) => ({
    id: `region-${i}`,
    kind: 'content',
    label: 'x',
    note: '',
  }));
  assert.throws(
    () =>
      parsePageTypeDocument(
        JSON.stringify({
          schemaVersion: 1,
          templates: [{ type: 'a', layout: 'stack', regions: many }],
        }),
        'test',
      ),
    /at most 100/,
  );
});

test('parseCommonPatterns requires unique pattern ids', () => {
  const library = {
    schemaVersion: 1,
    patterns: [
      {
        id: 'landing',
        label: 'Landing',
        layout: 'stack',
        regions: [{ id: 'navigation', kind: 'navigation', label: 'Navigation', note: '' }],
      },
    ],
  };
  assert.equal(parseCommonPatterns(JSON.stringify(library), 'test').patterns.length, 1);
  const duplicated = structuredClone(library);
  duplicated.patterns.push(duplicated.patterns[0]);
  assert.throws(
    () => parseCommonPatterns(JSON.stringify(duplicated), 'test'),
    /duplicate pattern id/,
  );
});

test('checkTokenEdit validates known primitives and rejects the rest', () => {
  const color = checkTokenEdit('neutral-light', 'primitive.color.accent', 'color', {
    colorSpace: 'oklch',
    components: [0.5, 0.1, 180],
  });
  assert.deepEqual(color.record.$value, { colorSpace: 'oklch', components: [0.5, 0.1, 180] });
  assert.throws(
    () =>
      checkTokenEdit('no-style', 'primitive.color.accent', 'color', {
        colorSpace: 'oklch',
        components: [0.5, 0.1, 180],
      }),
    /unknown style/,
  );
  assert.throws(
    () =>
      checkTokenEdit('neutral-light', 'primitive.color.nope', 'color', {
        colorSpace: 'oklch',
        components: [0.5, 0.1, 180],
      }),
    /not browser-editable/,
  );
  assert.throws(
    () =>
      checkTokenEdit('neutral-light', 'primitive.color.accent', 'dimension', {
        value: 1,
        unit: 'px',
      }),
    /needs \$type "color"/,
  );
  assert.throws(
    () =>
      checkTokenEdit('neutral-light', 'primitive.color.accent', 'color', {
        colorSpace: 'srgb',
        components: [1, 0, 0],
      }),
    /OKLCH/,
  );
  assert.throws(
    () =>
      checkTokenEdit('neutral-light', 'primitive.color.accent', 'color', {
        colorSpace: 'oklch',
        components: [2, 0.1, 180],
      }),
    /out of range/,
  );
  const dimension = checkTokenEdit('neutral-light', 'primitive.dimension.radius', 'dimension', {
    value: 8,
    unit: 'px',
  });
  assert.deepEqual(dimension.record.$value, { value: 8, unit: 'px' });
  assert.throws(
    () =>
      checkTokenEdit('neutral-light', 'primitive.dimension.radius', 'dimension', {
        value: 99,
        unit: 'px',
      }),
    /out of range/,
  );
  const family = checkTokenEdit('neutral-light', 'primitive.font.family', 'fontFamily', [
    'Georgia',
    'serif',
  ]);
  assert.deepEqual(family.record.$value, ['Georgia', 'serif']);
  assert.throws(
    () => checkTokenEdit('neutral-light', 'primitive.font.family', 'fontFamily', ['Papyrus']),
    /curated system stack/,
  );
});

test('computeReviewRevision is stable across key order and sensitive to inputs', () => {
  const sources = new Map([
    ['b.json', '{"b":1,"a":2}'],
    ['a.css', 'x'],
  ]);
  const a = computeReviewRevision({ planRevision: 'p', selectedStyle: 'neutral-light', sources });
  const b = computeReviewRevision({
    planRevision: 'p',
    selectedStyle: 'neutral-light',
    sources: new Map([
      ['a.css', 'x'],
      ['b.json', '{"a":2,"b":1}'],
    ]),
  });
  assert.equal(a, b);
  assert.notEqual(
    a,
    computeReviewRevision({ planRevision: 'p', selectedStyle: 'neutral-dark', sources }),
  );
  assert.notEqual(
    a,
    computeReviewRevision({ planRevision: 'q', selectedStyle: 'neutral-light', sources }),
  );
});

test('defaultPatternId and genericSketch cover the twelve library patterns', () => {
  assert.equal(defaultPatternId('Product Listing'), 'listing');
  assert.equal(defaultPatternId('checkout step'), 'checkout');
  assert.equal(defaultPatternId('bespoke'), undefined);
  const sketch = genericSketch('bespoke', 'note');
  assert.equal(sketch.layout, 'stack');
  assert.ok(
    sketch.regions.some((region) => region.id === 'main-information' && region.note === 'note'),
  );
});

test('renderSitemapHtml embeds shells, token css, and revisioned data without absolute roots', () => {
  const plan = websitePlanMetadata(parseWebsitePlan(doc(PLAN), 'plan.md'));
  const pageTypes = { schemaVersion: 1, templates: [] };
  const html = renderSitemapHtml({
    plan,
    sourceRef: '../plan.md',
    presentation: presentation({
      pageTypes,
      tokenCss: {
        'neutral-light': '[data-review-style="neutral-light"]{--review-test:1;}',
        'neutral-dark': ':root{}',
        'editorial-light': ':root{}',
      },
    }),
    assets: assets(),
    mode: 'snapshot',
  });
  assert.ok(html.includes('Review snapshot'));
  assert.ok(html.includes('"neutral-light":{"template":"shell"}'));
  assert.ok(html.includes('--review'));
  assert.ok(!html.includes('/tmp/') && !html.includes('C:\\'));
  assert.ok(html.includes('window.__sitemapMode="snapshot"'));
  assert.ok(html.includes('data-review-part="canvas"'), 'authored canvas content ships');
  assert.ok(html.includes('id="review-panel-sitemap"'));
  assert.ok(html.includes('id="review-panel-types"'));
  assert.ok(html.includes('id="review-panel-journeys"'));
  assert.ok(html.includes('id="action-save"'));
  assert.ok(
    html.includes('<div class="review-actions" id="actions-live" hidden>'),
    'snapshot hides live actions',
  );
  assert.ok(
    html.includes('<div class="review-actions" id="actions-snapshot">'),
    'snapshot shows offline actions',
  );
  const live = renderSitemapHtml({
    plan,
    sourceRef: '../plan.md',
    presentation: presentation({ pageTypes }),
    assets: assets(),
    mode: 'live',
  });
  assert.ok(live.includes('window.__sitemapMode="live"'));
});
