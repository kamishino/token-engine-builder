import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  buildMultiThemeTokens,
  buildTokens,
  compileCssDictionary,
  loadThemeTokens,
  ResolvedDictionary,
  themeSelector,
  verifyGeneratedFiles,
} from '../src/shared/compiler.ts';
import { runGenerate } from '../src/shared/generate.ts';

test('buildTokens compiles DTCG tokens to CSS, Tailwind @theme, docs, and visualizer', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'compiler-test-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'out');
    runGenerate([
      '--spec',
      'src/skills/kami-design-tokens/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    const source = [
      `${tokensDir.replaceAll('\\', '/')}/primitive/**/*.tokens.json`,
      `${tokensDir.replaceAll('\\', '/')}/semantic/light.tokens.json`,
      `${tokensDir.replaceAll('\\', '/')}/component/**/*.tokens.json`,
    ];

    const emitted = await buildTokens({
      source,
      outDir,
      visualizer: true,
      guide: {
        name: 'Compiler Test Brand',
        overview: 'Test overview description.',
      },
    });

    assert.ok(emitted.artifacts['tokens.css']?.endsWith('tokens.css'));
    assert.ok(emitted.artifacts['tokens.js']?.endsWith('tokens.js'));
    assert.ok(emitted.artifacts['tokens.d.ts']?.endsWith('tokens.d.ts'));
    assert.ok(emitted.artifacts['theme.css']?.endsWith('theme.css'));
    assert.ok(emitted.artifacts['components.md']?.endsWith('components.md'));
    assert.ok(emitted.artifacts['DESIGN.md']?.endsWith('DESIGN.md'));
    assert.ok(emitted.artifacts['visualizer.html']?.endsWith('visualizer.html'));

    const tokensJs = readFileSync(join(outDir, 'tokens.js'), 'utf8');
    assert.ok(tokensJs.includes('export const'));
    assert.ok(tokensJs.includes('export default tokens;'));

    const tokensDts = readFileSync(join(outDir, 'tokens.d.ts'), 'utf8');
    assert.ok(tokensDts.includes('export declare const'));
    assert.ok(tokensDts.includes('export default tokens;'));
    const tokensCss = readFileSync(join(outDir, 'tokens.css'), 'utf8');
    assert.ok(tokensCss.includes(':root {'));
    assert.ok(tokensCss.includes('--color-'));

    const themeCss = readFileSync(join(outDir, 'theme.css'), 'utf8');
    assert.ok(themeCss.includes('@theme {'));

    const componentsMd = readFileSync(join(outDir, 'components.md'), 'utf8');
    assert.ok(componentsMd.includes('## button'));

    const designMd = readFileSync(join(outDir, 'DESIGN.md'), 'utf8');
    assert.ok(designMd.includes('Compiler Test Brand'));
    assert.ok(designMd.includes('## Colors'));

    const visualizerHtml = readFileSync(join(outDir, 'visualizer.html'), 'utf8');
    assert.ok(visualizerHtml.includes('<!DOCTYPE html>'));
    assert.ok(visualizerHtml.includes('Compiler Test Brand'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('buildTokens supports custom CSS selector scoping', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'compiler-selector-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'out');
    runGenerate([
      '--spec',
      'src/skills/kami-design-tokens/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    const source = [
      `${tokensDir.replaceAll('\\', '/')}/primitive/**/*.tokens.json`,
      `${tokensDir.replaceAll('\\', '/')}/semantic/light.tokens.json`,
      `${tokensDir.replaceAll('\\', '/')}/component/**/*.tokens.json`,
    ];

    await buildTokens({
      source,
      outDir,
      selector: ':host, :root',
    });

    const tokensCss = readFileSync(join(outDir, 'tokens.css'), 'utf8');
    assert.ok(tokensCss.includes(':host, :root {'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('themeSelector generates proper scoped overrides for standard, host, and class selectors', () => {
  assert.equal(themeSelector('dark', ':root'), '[data-theme="dark"]');
  assert.equal(themeSelector('dark', ':host'), ':host([data-theme="dark"])');
  assert.equal(
    themeSelector('dark', ':host, :root'),
    ':host([data-theme="dark"]), [data-theme="dark"]',
  );
  assert.equal(
    themeSelector('dark', '.bento-hud'),
    '[data-theme="dark"] .bento-hud, .bento-hud[data-theme="dark"]',
  );
});

test('buildMultiThemeTokens emits consolidated CSS and per-theme files', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'compiler-multi-theme-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'out');
    runGenerate([
      '--spec',
      'src/skills/kami-design-tokens/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    const emitted = await buildMultiThemeTokens({
      tokensDir,
      themes: ['light', 'dark', 'high-contrast'],
      outDir,
      selector: ':host, :root',
    });

    assert.ok(emitted.artifacts['tokens.css']);
    assert.ok(emitted.artifacts['tokens.dark.css']);
    assert.ok(emitted.artifacts['tokens.light.css']);
    assert.ok(emitted.artifacts['tokens.high-contrast.css']);
    assert.ok(emitted.artifacts['tokens.js']);
    assert.ok(emitted.artifacts['tokens.d.ts']);

    const tokensCss = readFileSync(join(outDir, 'tokens.css'), 'utf8');
    assert.ok(tokensCss.includes(':host, :root {'));
    assert.ok(tokensCss.includes('@media (prefers-color-scheme: dark) {'));
    assert.ok(tokensCss.includes(':host([data-theme="dark"]), [data-theme="dark"] {'));
    assert.ok(
      tokensCss.includes(':host([data-theme="high-contrast"]), [data-theme="high-contrast"] {'),
    );

    const tokensJs = readFileSync(join(outDir, 'tokens.js'), 'utf8');
    assert.ok(tokensJs.includes('export const themes ='));
    assert.ok(tokensJs.includes('"dark":'));
    assert.ok(tokensJs.includes('"highContrast":') || tokensJs.includes('"high-contrast":'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('ResolvedDictionary provides lookup and fail-closed require', () => {
  const dict = new ResolvedDictionary([
    { name: 'primary', path: ['color', 'brand', '500'], $value: '#2563eb' },
    { name: 'canvas', path: ['color', 'bg', 'canvas'], value: '#ffffff' },
  ]);

  assert.equal(dict.optional('color.brand.500', '#000'), '#2563eb');
  assert.equal(dict.optional('color.bg.canvas', '#000'), '#ffffff');
  assert.equal(dict.optional('nonexistent.path', '#fallback'), '#fallback');
  assert.equal(dict.require('color.brand.500', 'test-format'), '#2563eb');
  assert.throws(() => dict.require('nonexistent.path', 'test-format'), {
    message: /format test-format: missing required token "nonexistent.path"/,
  });
});

test('buildTokens fails closed when required token is missing', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'compiler-fail-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const outDir = join(dir, 'out');
    runGenerate([
      '--spec',
      'src/skills/kami-design-tokens/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    rmSync(join(tokensDir, 'primitive', 'radius.tokens.json'));

    const source = [
      `${tokensDir.replaceAll('\\', '/')}/primitive/**/*.tokens.json`,
      `${tokensDir.replaceAll('\\', '/')}/semantic/light.tokens.json`,
      `${tokensDir.replaceAll('\\', '/')}/component/**/*.tokens.json`,
    ];

    await assert.rejects(
      () =>
        buildTokens({
          source,
          outDir,
        }),
      /missing required token|Some token references/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('loadThemeTokens fails closed on a missing theme file', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'theme-missing-'));
  try {
    await assert.rejects(() => loadThemeTokens(dir, 'light'), /semantic theme file not found/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyGeneratedFiles returns no problems for valid artifacts', () => {
  const problems = verifyGeneratedFiles({
    css: ':root { --color-blue: oklch(60% 0.15 250); }',
    theme: '@theme { --color-blue: oklch(60% 0.15 250); }',
    design: '---\ncolors:\n  primary: "#2563eb"\n---',
    expectedPrimaryHex: '#2563eb',
  });
  assert.deepEqual(problems, []);
});

test('verifyGeneratedFiles reports missing oklch, missing theme block, or design primary mismatch', () => {
  const problems = verifyGeneratedFiles({
    css: ':root { --color-blue: #2563eb; }',
    theme: ':root { --color-blue: #2563eb; }',
    design: '---\ncolors:\n  primary: "#112233"\n---',
    expectedPrimaryHex: '#2563eb',
  });
  assert.equal(problems.length, 3);
  assert.ok(problems.some((p) => p.includes('tokens.css carries no oklch()')));
  assert.ok(problems.some((p) => p.includes('theme.css has no @theme block')));
  assert.ok(problems.some((p) => p.includes('DESIGN.md primary #112233 ≠ spec anchor #2563eb')));
});

test('compileCssDictionary preserves aliases as var(), scopes selectors, and maps css names', async () => {
  const { css, tokens } = await compileCssDictionary({
    tokens: {
      primitive: {
        $type: 'color',
        color: {
          brand: {
            500: { $value: { colorSpace: 'oklch', components: [0.6, 0.15, 250] } },
          },
        },
      },
      semantic: {
        $type: 'color',
        action: { $value: '{primitive.color.brand.500}' },
      },
    },
    selector: '.sandbox',
    cssNames: {
      'primitive.color.brand.500': '--sandbox-primitive-color-brand-500',
      'semantic.action': '--sandbox-semantic-action',
    },
  });
  assert.ok(css.includes('.sandbox {'));
  assert.ok(css.includes('--sandbox-primitive-color-brand-500:'));
  assert.ok(css.includes('--sandbox-semantic-action: var(--sandbox-primitive-color-brand-500);'));
  assert.ok(!css.includes('Generated on') && !css.includes('Do not edit directly'));
  const paths = tokens.map((token) => token.path.join('.'));
  assert.deepEqual(paths, [...paths].sort());
  const action = tokens.find((token) => token.path.join('.') === 'semantic.action');
  assert.equal(action?.original?.$value, '{primitive.color.brand.500}');
});

test('compileCssDictionary preserves dimension units and serializes font family/weight', async () => {
  const { css } = await compileCssDictionary({
    tokens: {
      primitive: {
        space: {
          a: { $value: { value: 16, unit: 'px' }, $type: 'dimension' },
          b: { $value: { value: 1, unit: 'rem' }, $type: 'dimension' },
          measure: { $value: '62ch', $type: 'string' },
        },
        font: {
          family: {
            sans: { $value: ['Segoe UI', 'system-ui', 'sans-serif'], $type: 'fontFamily' },
          },
          weight: { strong: { $value: 700, $type: 'fontWeight' } },
        },
        motion: {
          ease: { $value: [0.2, 0, 0, 1], $type: 'cubicBezier' },
        },
      },
    },
    selector: ':root',
    preserveUnits: true,
    cssNames: {
      'primitive.space.a': '--space-a',
      'primitive.space.b': '--space-b',
      'primitive.space.measure': '--space-measure',
      'primitive.font.family.sans': '--font-sans',
      'primitive.font.weight.strong': '--font-weight-strong',
      'primitive.motion.ease': '--ease-standard',
    },
  });
  assert.ok(css.includes('--space-a: 16px;'));
  assert.ok(css.includes('--space-b: 1rem;'));
  assert.ok(css.includes('--space-measure: 62ch;'));
  assert.ok(css.includes('--font-sans: "Segoe UI", system-ui, sans-serif;'));
  assert.ok(css.includes('--font-weight-strong: 700;'));
  assert.ok(css.includes('--ease-standard: cubic-bezier(0.2, 0, 0, 1);'));
});

test('compileCssDictionary normalizes dimensions to rem unless units are preserved', async () => {
  const { css } = await compileCssDictionary({
    tokens: {
      primitive: {
        space: { a: { $value: { value: 16, unit: 'px' }, $type: 'dimension' } },
      },
    },
    selector: ':root',
    cssNames: { 'primitive.space.a': '--space-a' },
  });
  assert.ok(css.includes('--space-a: 1rem;'));
});

test('compileCssDictionary filterPaths limits emitted declarations only', async () => {
  const tokens = {
    primitive: {
      color: {
        base: { $value: { colorSpace: 'oklch', components: [0.5, 0.1, 200] }, $type: 'color' },
        other: { $value: { colorSpace: 'oklch', components: [0.4, 0.1, 200] }, $type: 'color' },
      },
    },
    semantic: {
      $type: 'color',
      action: { $value: '{primitive.color.base}' },
    },
  };
  const { css } = await compileCssDictionary({
    tokens,
    selector: '.sandbox',
    cssNames: {
      'primitive.color.base': '--base',
      'primitive.color.other': '--other',
      'semantic.action': '--action',
    },
    filterPaths: ['semantic.action'],
  });
  assert.ok(css.includes('--action: var(--base);'));
  assert.ok(!css.includes('--base:'));
  assert.ok(!css.includes('--other:'));
});
