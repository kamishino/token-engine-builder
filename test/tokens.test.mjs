import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  DEFAULT_THEME,
  deepMerge,
  flattenTokens,
  loadTokenTree,
  overlayViolation,
  setTokenLeaf,
  tokenSourceFiles,
  tokenThemes,
  validateTierDependencies,
  walkTokenLeaves,
} from '../src/shared/tokens.ts';

const writeJson = (root, rel, data) => {
  const path = join(root, rel);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
};

function makeAppearanceFixture() {
  const dir = mkdtempSync(join(tmpdir(), 'tokens-appearance-'));
  writeJson(dir, 'primitive/color.tokens.json', {
    color: {
      $type: 'color',
      black: { $value: 'oklch(0% 0 0)', $type: 'color' },
      white: { $value: 'oklch(100% 0 0)', $type: 'color' },
    },
  });
  writeJson(dir, 'semantic/color.tokens.json', {
    semantic: {
      color: {
        $type: 'color',
        bg: { $value: '{color.white}', $type: 'color' },
        text: { $value: '{color.black}', $type: 'color' },
      },
    },
  });
  writeJson(dir, 'component/button.tokens.json', {
    component: {
      button: {
        bg: { $value: '{semantic.color.bg}', $type: 'color' },
        text: { $value: '{semantic.color.text}', $type: 'color' },
      },
    },
  });
  writeJson(dir, 'themes/dark/semantic/color.tokens.json', {
    semantic: { color: { bg: { $value: '{color.black}', $type: 'color' } } },
  });
  writeJson(dir, 'themes/dark/component/button.tokens.json', {
    component: { button: { bg: { $value: '{semantic.color.text}', $type: 'color' } } },
  });
  writeJson(dir, 'themes/sepia/semantic/color.tokens.json', {
    semantic: { color: { text: { $value: '{color.white}', $type: 'color' } } },
  });
  return dir;
}

test('deepMerge merges objects without mutating source', () => {
  const target = { a: { b: 1 }, c: 2 };
  const source = { a: { d: 3 }, e: 4 };
  const merged = deepMerge(target, source);
  assert.deepEqual(merged, { a: { b: 1, d: 3 }, c: 2, e: 4 });
  assert.deepEqual(source, { a: { d: 3 }, e: 4 });
});

test('flattenTokens tags owning tier and dotted path', () => {
  const tree = { color: { brand: { $value: '{color.neutral.500}' } } };
  const flat = flattenTokens(tree, '', 'semantic');
  assert.equal(flat.has('color.brand'), true);
  assert.deepEqual(flat.get('color.brand'), { value: '{color.neutral.500}', tier: 'semantic' });
});

test('walkTokenLeaves visits leaves with custom separator', () => {
  const tree = {
    color: {
      brand: {
        500: { $value: '#ffffff', $type: 'color' },
      },
      $type: 'color',
    },
  };

  const slashPaths = [];
  walkTokenLeaves(tree, '/', (path, rec) => {
    slashPaths.push({ path, val: rec.$value });
  });
  assert.deepEqual(slashPaths, [{ path: 'color/brand/500', val: '#ffffff' }]);
});

test('tokenThemes discovers the baseline plus nonempty appearance overrides', () => {
  const dir = makeAppearanceFixture();
  try {
    assert.deepEqual(tokenThemes(dir), [DEFAULT_THEME, 'dark', 'sepia']);
    mkdirSync(join(dir, 'themes', 'empty', 'semantic'), { recursive: true });
    assert.deepEqual(tokenThemes(dir), [DEFAULT_THEME, 'dark', 'sepia']);
    assert.deepEqual(tokenThemes(join(dir, 'missing')), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('tokenSourceFiles lists baseline tiers then the selected theme patches', () => {
  const dir = makeAppearanceFixture();
  try {
    assert.deepEqual(
      tokenSourceFiles(dir, DEFAULT_THEME).map((file) => file.tier),
      ['primitive', 'semantic', 'component'],
    );
    assert.deepEqual(
      tokenSourceFiles(dir, 'dark').map((file) => `${file.tier}:${file.path.includes('themes')}`),
      ['primitive:false', 'semantic:false', 'component:false', 'semantic:true', 'component:true'],
    );
    assert.throws(() => tokenSourceFiles(dir, 'nope'), /theme "nope" not found/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('light resolves the baseline, dark applies semantic and component patches', () => {
  const dir = makeAppearanceFixture();
  try {
    const light = loadTokenTree(dir);
    assert.equal(light.flat.get('semantic.color.bg')?.value, '{color.white}');
    assert.equal(light.flat.get('component.button.bg')?.value, '{semantic.color.bg}');

    const dark = loadTokenTree(dir, { theme: 'dark' });
    assert.equal(dark.flat.get('semantic.color.bg')?.value, '{color.black}');
    assert.equal(dark.flat.get('component.button.bg')?.value, '{semantic.color.text}');
    assert.deepEqual(dark.checkRawValueViolations(), []);
    assert.deepEqual(dark.checkUnresolvedAliases(), []);

    const sepia = loadTokenTree(dir, { theme: 'sepia' });
    assert.equal(sepia.flat.get('semantic.color.bg')?.value, '{color.white}');
    assert.equal(sepia.flat.get('semantic.color.text')?.value, '{color.white}');
    assert.equal(sepia.flat.get('component.button.bg')?.value, '{semantic.color.bg}');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('composition never mutates cached documents or the baseline', () => {
  const dir = makeAppearanceFixture();
  try {
    const cache = new Map();
    const dark = loadTokenTree(dir, { theme: 'dark', cache });
    const cachedBefore = JSON.stringify([...cache.entries()]);
    const light = loadTokenTree(dir, { theme: DEFAULT_THEME, cache });
    assert.equal(light.flat.get('semantic.color.bg')?.value, '{color.white}');
    assert.equal(JSON.stringify([...cache.entries()]), cachedBefore);
    assert.equal(
      light.merged.semantic.color.bg.$value,
      '{color.white}',
    );

    const reversed = loadTokenTree(dir, { theme: DEFAULT_THEME });
    assert.equal(reversed.flat.get('semantic.color.bg')?.value, '{color.white}');
    assert.equal(
      dark.merged.semantic.color.bg.$value,
      '{color.black}',
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('composition rejects unknown overrides, tier lies and duplicates', () => {
  const dir = makeAppearanceFixture();
  try {
    writeJson(dir, 'themes/dark/semantic/bad.tokens.json', {
      semantic: { color: { nope: { $value: '{color.black}', $type: 'color' } } },
    });
    assert.throws(() => loadTokenTree(dir, { theme: 'dark' }), /matches no baseline token/);
    rmSync(join(dir, 'themes/dark/semantic/bad.tokens.json'));

    writeJson(dir, 'themes/dark/component/bad.tokens.json', {
      component: { button: { text: { $value: '{color.black}', $type: 'color' } } },
    });
    assert.throws(() => loadTokenTree(dir, { theme: 'dark' }), /must alias a semantic/);
    rmSync(join(dir, 'themes/dark/component/bad.tokens.json'));

    writeJson(dir, 'semantic/dup.tokens.json', {
      semantic: { color: { bg: { $value: '{color.black}', $type: 'color' } } },
    });
    assert.throws(() => loadTokenTree(dir), /duplicate token "semantic.color.bg"/);
    rmSync(join(dir, 'semantic/dup.tokens.json'));

    writeJson(dir, 'themes/dark/primitive/color.tokens.json', {
      color: { black: { $value: 'oklch(0% 0 0)', $type: 'color' } },
    });
    assert.throws(() => tokenThemes(dir), /themes may only override semantic\/ or component\//);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('strict tier dependencies reject bypasses and primitive aliases', () => {
  const tokens = new Map([
    ['color.black', { value: 'oklch(0% 0 0)', tier: 'primitive' }],
    ['semantic.color.text', { value: '{color.black}', tier: 'semantic' }],
    ['component.button.text', { value: '{semantic.color.text}', tier: 'component' }],
  ]);
  assert.deepEqual(validateTierDependencies(tokens), []);

  const bypass = new Map(tokens);
  bypass.set('component.button.bg', { value: '{color.black}', tier: 'component' });
  assert.equal(validateTierDependencies(bypass)[0].path, 'component.button.bg');
  assert.match(validateTierDependencies(bypass)[0].message, /must alias a semantic token/);

  const sameTier = new Map(tokens);
  sameTier.set('semantic.color.surface', { value: '{semantic.color.text}', tier: 'semantic' });
  assert.match(validateTierDependencies(sameTier)[0].message, /must alias a primitive token/);

  const primitiveAlias = new Map(tokens);
  primitiveAlias.set('color.alias', { value: '{color.black}', tier: 'primitive' });
  assert.match(validateTierDependencies(primitiveAlias)[0].message, /raw value required/);
});

test('setTokenLeaf inserts sparse overrides without cloning the whole tree', () => {
  const tree = {};
  setTokenLeaf(tree, ['semantic', 'color', 'bg'], { $value: '{color.black}' });
  assert.deepEqual(tree, { semantic: { color: { bg: { $value: '{color.black}' } } } });
});

test('overlayViolation reports missing baseline, wrong tier, and changed type', () => {
  assert.equal(
    overlayViolation('semantic.color.bg', undefined, { tier: 'semantic', type: 'color' }),
    'override "semantic.color.bg" matches no baseline token',
  );
  assert.equal(
    overlayViolation(
      'semantic.color.bg',
      { tier: 'primitive', type: 'color' },
      { tier: 'semantic', type: 'color' },
    ),
    'override "semantic.color.bg" belongs to primitive but is declared under semantic',
  );
  assert.equal(
    overlayViolation(
      'semantic.color.bg',
      { tier: 'semantic', type: 'color' },
      { tier: 'semantic', type: 'dimension' },
    ),
    'override "semantic.color.bg" changes type from "color" to "dimension"',
  );
  assert.equal(
    overlayViolation(
      'semantic.color.bg',
      { tier: 'semantic', type: 'color' },
      { tier: 'semantic', type: 'color' },
    ),
    undefined,
  );
});

test('overlayViolation ignores a missing type on either side', () => {
  assert.equal(
    overlayViolation(
      'semantic.color.bg',
      { tier: 'semantic', type: undefined },
      { tier: 'semantic', type: 'color' },
    ),
    undefined,
  );
  assert.equal(
    overlayViolation(
      'semantic.color.bg',
      { tier: 'semantic', type: 'color' },
      { tier: 'semantic', type: undefined },
    ),
    undefined,
  );
  assert.equal(
    overlayViolation(
      'semantic.color.bg',
      { tier: 'semantic', type: undefined },
      { tier: 'semantic', type: undefined },
    ),
    undefined,
  );
});
