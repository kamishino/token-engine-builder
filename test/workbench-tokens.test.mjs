import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import {
  buildWorkbenchTokenCss,
  loadWorkbenchTokenSources,
} from '../src/workbench/workbench-tokens.ts';

const COLOR = { colorSpace: 'oklch', components: [0.6, 0.15, 250] };

function writeJson(root, rel, value) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function makeWorkspace(overrides = {}) {
  const root = mkdtempSync(join(tmpdir(), 'workbench-tokens-'));
  const sandbox = {
    primitive: {
      primitive: {
        $type: 'color',
        color: { brand: { 500: { $value: COLOR } } },
        space: { a: { $value: { value: 16, unit: 'px' }, $type: 'dimension' } },
      },
    },
    semantic: {
      semantic: {
        $type: 'color',
        action: { $value: '{primitive.color.brand.500}' },
      },
    },
    component: { component: {} },
    mobile: null,
    ...overrides,
  };
  writeJson(root, 'tokens/sandbox/primitive.tokens.json', sandbox.primitive);
  writeJson(root, 'tokens/sandbox/semantic.tokens.json', sandbox.semantic);
  writeJson(root, 'tokens/sandbox/component.tokens.json', sandbox.component);
  const shell = {
    primitive: { primitive: { $type: 'color', bg: { $value: COLOR } } },
    semantic: { semantic: { $type: 'color', surface: { $value: '{primitive.bg}' } } },
    component: { component: {} },
  };
  writeJson(root, 'tokens/shell/primitive.tokens.json', shell.primitive);
  writeJson(root, 'tokens/shell/semantic.tokens.json', shell.semantic);
  writeJson(root, 'tokens/shell/component.tokens.json', shell.component);
  if (sandbox.mobile !== null) {
    writeJson(root, 'tokens/sandbox/overrides/mobile.tokens.json', sandbox.mobile);
  }
  return root;
}

test('loadWorkbenchTokenSources loads both namespaces with fixed queries', () => {
  const root = makeWorkspace();
  try {
    const sources = loadWorkbenchTokenSources(root);
    assert.deepEqual(sources.namespaces.sandbox.files, [
      'tokens/sandbox/primitive.tokens.json',
      'tokens/sandbox/semantic.tokens.json',
      'tokens/sandbox/component.tokens.json',
    ]);
    assert.equal(sources.namespaces.sandbox.query, '(width <= 767px)');
    assert.equal(sources.namespaces.shell.query, '(width < 768px)');
    assert.equal(sources.namespaces.sandbox.overrides, null);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbenchTokenCss scopes namespaces, preserves aliases, and resolves metadata', async () => {
  const root = makeWorkspace();
  try {
    const { css, metadata } = await buildWorkbenchTokenCss(root);
    assert.ok(css.includes('.sandbox {'));
    assert.ok(css.includes('html[data-workbench-view="catalog"] {'));
    assert.ok(css.includes('--sandbox-semantic-action: var(--sandbox-primitive-color-brand-500);'));
    assert.ok(css.includes('--sandbox-primitive-space-a: 16px;'));
    assert.ok(!css.includes(root));

    const sandbox = metadata.namespaces.sandbox;
    assert.deepEqual(sandbox.sources, [
      'tokens/sandbox/primitive.tokens.json',
      'tokens/sandbox/semantic.tokens.json',
      'tokens/sandbox/component.tokens.json',
    ]);
    const action = sandbox.entries.find((entry) => entry.path === 'semantic.action');
    assert.equal(action.cssName, '--sandbox-semantic-action');
    assert.equal(action.$value, '{primitive.color.brand.500}');
    assert.equal(action.cssValue, 'var(--sandbox-primitive-color-brand-500)');
    assert.equal(action.source, 'tokens/sandbox/semantic.tokens.json');
    assert.deepEqual(sandbox.overrides, []);
    const brand = sandbox.entries.find((entry) => entry.path === 'primitive.color.brand.500');
    assert.deepEqual(brand.$value, COLOR);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('cssName $extensions override wins over the default mapping', async () => {
  const root = makeWorkspace({
    semantic: {
      semantic: {
        $type: 'color',
        action: {
          $value: '{primitive.color.brand.500}',
          $extensions: { 'org.token-engine.workbench': { cssName: '--shell-bg' } },
        },
      },
    },
  });
  try {
    const { css, metadata } = await buildWorkbenchTokenCss(root);
    assert.ok(css.includes('--shell-bg: var(--sandbox-primitive-color-brand-500);'));
    const action = metadata.namespaces.sandbox.entries.find((e) => e.path === 'semantic.action');
    assert.equal(action.cssName, '--shell-bg');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('mobile override emits only delta leaves inside the namespace media query', async () => {
  const root = makeWorkspace({
    mobile: {
      primitive: {
        space: { a: { $value: { value: 8, unit: 'px' }, $type: 'dimension' } },
      },
    },
  });
  try {
    const { css, metadata } = await buildWorkbenchTokenCss(root);
    assert.ok(css.includes('@media (width <= 767px)'));
    const mediaAt = css.indexOf('@media (width <= 767px)');
    const after = css.slice(mediaAt);
    assert.ok(after.includes('--sandbox-primitive-space-a: 8px;'));
    assert.ok(!after.includes('--sandbox-primitive-color-brand-500:'));
    assert.equal(metadata.namespaces.sandbox.overrides.length, 1);
    assert.equal(metadata.namespaces.sandbox.overrides[0].path, 'primitive.space.a');
    assert.equal(
      metadata.namespaces.sandbox.overrides[0].source,
      'tokens/sandbox/overrides/mobile.tokens.json',
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('tier discipline: primitive aliases and semantic raw values are refused with file/path', () => {
  const primitiveAlias = makeWorkspace();
  try {
    writeJson(primitiveAlias, 'tokens/sandbox/primitive.tokens.json', {
      primitive: { color: { x: { $value: '{primitive.color.brand.500}', $type: 'color' } } },
    });
    assert.throws(
      () => loadWorkbenchTokenSources(primitiveAlias),
      /primitive\.tokens\.json.*primitive\.color\.x.*raw value required/,
    );
  } finally {
    rmSync(primitiveAlias, { recursive: true, force: true });
  }

  const semanticRaw = makeWorkspace();
  try {
    writeJson(semanticRaw, 'tokens/sandbox/semantic.tokens.json', {
      semantic: { action: { $value: COLOR, $type: 'color' } },
    });
    assert.throws(
      () => loadWorkbenchTokenSources(semanticRaw),
      /semantic\.tokens\.json.*semantic\.action.*alias value required/,
    );
  } finally {
    rmSync(semanticRaw, { recursive: true, force: true });
  }
});

test('cross-namespace and cyclic aliases are refused', () => {
  const cross = makeWorkspace();
  try {
    writeJson(cross, 'tokens/sandbox/semantic.tokens.json', {
      semantic: { action: { $value: '{primitive.bg}', $type: 'color' } },
    });
    assert.throws(
      () => loadWorkbenchTokenSources(cross),
      /references unknown path "primitive\.bg"/,
    );
  } finally {
    rmSync(cross, { recursive: true, force: true });
  }

  const cyclic = makeWorkspace();
  try {
    writeJson(cyclic, 'tokens/sandbox/semantic.tokens.json', {
      semantic: {
        a: { $value: '{semantic.b}', $type: 'color' },
        b: { $value: '{semantic.a}', $type: 'color' },
      },
    });
    assert.throws(
      () => loadWorkbenchTokenSources(cyclic),
      /alias cycle|must alias a primitive token/,
    );
  } finally {
    rmSync(cyclic, { recursive: true, force: true });
  }
});

test('duplicate css names and missing sources are refused', () => {
  const root = makeWorkspace();
  try {
    writeJson(root, 'tokens/sandbox/semantic.tokens.json', {
      semantic: {
        action: { $value: '{primitive.color.brand.500}', $type: 'color' },
        alias: {
          $value: '{primitive.color.brand.500}',
          $type: 'color',
          $extensions: { 'org.token-engine.workbench': { cssName: '--sandbox-semantic-action' } },
        },
      },
    });
    assert.throws(() => loadWorkbenchTokenSources(root), /collides/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }

  const empty = mkdtempSync(join(tmpdir(), 'workbench-tokens-empty-'));
  try {
    assert.throws(
      () => loadWorkbenchTokenSources(empty),
      /tokens\/sandbox\/primitive\.tokens\.json: missing required token source/,
    );
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
});

test('mobile overrides must target existing paths and keep the baseline tier', () => {
  const unknown = makeWorkspace({
    mobile: {
      semantic: {
        action: { $value: '{primitive.color.brand.500}' },
        ghost: { $value: '{primitive.color.brand.500}' },
      },
    },
  });
  try {
    assert.throws(() => loadWorkbenchTokenSources(unknown), /matches no baseline token/);
  } finally {
    rmSync(unknown, { recursive: true, force: true });
  }

  const wrongTier = makeWorkspace({
    mobile: { semantic: { 'primitive.color.brand.500': { $value: COLOR, $type: 'color' } } },
  });
  try {
    assert.throws(
      () => loadWorkbenchTokenSources(wrongTier),
      /matches no baseline token|belongs to primitive/,
    );
  } finally {
    rmSync(wrongTier, { recursive: true, force: true });
  }

  const badRoot = makeWorkspace({
    mobile: { theme: { action: { $value: '{primitive.color.brand.500}' } } },
  });
  try {
    assert.throws(
      () => loadWorkbenchTokenSources(badRoot),
      /expected a primitive\/semantic\/component root/,
    );
  } finally {
    rmSync(badRoot, { recursive: true, force: true });
  }
});

test('mobile overrides cannot bypass the tier chain', () => {
  const root = makeWorkspace({
    mobile: { semantic: { action: { $value: COLOR, $type: 'color' } } },
  });
  try {
    assert.throws(() => loadWorkbenchTokenSources(root), /alias value required/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
