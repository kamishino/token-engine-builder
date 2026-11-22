import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { EXIT } from '../src/shared/exit-codes.ts';
import { resolveTarget } from '../src/skills/kami-design-prototype/assets/scaffold/components/spacing-evidence.js';
import { buildWorkbench, WorkbenchBuildError } from '../src/workbench/workbench-build.ts';
import {
  applyFontLinks,
  FONT_REGION_END,
  FONT_REGION_START,
  projectModuleSource,
  readProjectConfig,
} from '../src/workbench/workbench-project.ts';

const repoRoot = process.cwd();
const COLOR = { colorSpace: 'oklch', components: [0.6, 0.15, 250] };
const TRIAL = {
  id: 'nunito-nunito',
  name: 'Nunito / Nunito',
  headline: 700,
  display: "'Nunito', sans-serif",
  body: "'Nunito', sans-serif",
  recommended: true,
  note: 'Project baseline.',
};
const LINK = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;700&display=swap';

function write(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(
    abs,
    typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`,
    'utf8',
  );
}

function documentWithRegion(view) {
  return [
    '<!doctype html>',
    `<html data-workbench-view="${view}">`,
    '  <head>',
    `    ${FONT_REGION_START}`,
    '    <link href="https://fonts.googleapis.com/css2?family=Manrope&amp;display=swap" rel="stylesheet" />',
    `    ${FONT_REGION_END}`,
    '  </head>',
    '</html>',
    '',
  ].join('\n');
}

function makeWorkspace() {
  const root = mkdtempSync(join(tmpdir(), 'workbench-project-'));
  for (const ns of ['sandbox', 'shell']) {
    write(root, `src/tokens/${ns}/primitive.tokens.json`, {
      primitive: { $type: 'color', bg: { $value: COLOR } },
    });
    write(root, `src/tokens/${ns}/semantic.tokens.json`, {
      semantic: { $type: 'color', surface: { $value: '{primitive.bg}' } },
    });
    write(root, `src/tokens/${ns}/component.tokens.json`, { component: {} });
  }
  write(root, 'src/index.html', documentWithRegion('catalog'));
  write(root, 'src/preview.html', documentWithRegion('preview'));
  write(root, 'src/styles/main.css', 'body { margin: 0; }\n');
  write(
    root,
    'src/components/main.js',
    [
      "import 'virtual:workbench-tokens.css';",
      "import '../styles/main.css';",
      "import { icons, fontTrials } from 'virtual:workbench-project';",
      'export const projectIcons = icons;',
      'export const projectFontTrials = fontTrials;',
      '',
    ].join('\n'),
  );
  return root;
}

test('readProjectConfig keeps every shell default when the file is absent', () => {
  const root = makeWorkspace();
  try {
    assert.deepEqual(readProjectConfig(join(root, 'src')), { fontLinks: null, fontTrials: null });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('readProjectConfig returns validated font links and trials', () => {
  const root = makeWorkspace();
  try {
    write(root, 'src/project/workbench.json', { fonts: { links: [LINK], trials: [TRIAL] } });
    assert.deepEqual(readProjectConfig(join(root, 'src')), {
      fontLinks: [LINK],
      fontTrials: [TRIAL],
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('readProjectConfig names the invalid field', () => {
  const cases = [
    ['{ not json', 'invalid JSON'],
    [{ colours: {} }, 'unsupported field "colours"'],
    [
      { fonts: { links: ['http://insecure.example/font.css'] } },
      'fonts.links[0] must be an https:// URL',
    ],
    [{ fonts: { links: ['https://x.example/a" onload="x'] } }, 'fonts.links[0]'],
    [{ fonts: { trials: [] } }, 'fonts.trials must be a non-empty array'],
    [
      { fonts: { trials: [{ ...TRIAL, id: 'Not Kebab' }] } },
      'fonts.trials[0].id must be kebab-case',
    ],
    [{ fonts: { trials: [{ ...TRIAL, extra: 1 }] } }, 'unsupported field "extra"'],
    [
      { fonts: { trials: [{ ...TRIAL, recommended: false }] } },
      'exactly one font trial must be recommended, found 0',
    ],
    [
      { fonts: { trials: [TRIAL, { ...TRIAL, id: 'second' }] } },
      'exactly one font trial must be recommended, found 2',
    ],
    [
      { fonts: { trials: [TRIAL, { ...TRIAL, recommended: false }] } },
      'duplicate font trial id "nunito-nunito"',
    ],
  ];
  for (const [content, expected] of cases) {
    const root = makeWorkspace();
    try {
      write(root, 'src/project/workbench.json', content);
      assert.throws(
        () => readProjectConfig(join(root, 'src')),
        (error) => error instanceof Error && error.message.includes(expected),
        expected,
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test('applyFontLinks replaces only the delimited region and escapes ampersands', () => {
  const html = documentWithRegion('catalog');
  assert.equal(applyFontLinks(html, null, 'src/index.html'), html);
  const out = applyFontLinks(html, [LINK], 'src/index.html');
  assert.ok(out.includes(`<link href="${LINK.replaceAll('&', '&amp;')}" rel="stylesheet" />`));
  assert.equal(out.includes('family=Manrope'), false);
  assert.ok(out.indexOf(FONT_REGION_START) < out.indexOf(FONT_REGION_END));
  assert.ok(out.startsWith('<!doctype html>') && out.trimEnd().endsWith('</html>'));
  assert.equal(applyFontLinks(out, [LINK], 'src/index.html'), out, 'applying twice is stable');
  assert.throws(
    () => applyFontLinks('<!doctype html><html></html>', [LINK], 'src/index.html'),
    (error) =>
      error instanceof Error &&
      error.message.includes('src/index.html has no project font region') &&
      error.message.includes('run "workbench.mjs upgrade"'),
  );
});

test('projectModuleSource exports empty icons without a project icons file', () => {
  const root = makeWorkspace();
  try {
    const source = projectModuleSource(join(root, 'src'), { fontLinks: null, fontTrials: null });
    assert.ok(source.includes('export const icons = {};'));
    assert.ok(source.includes('export const fontTrials = null;'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench writes project font links into both documents and bundles project icons', async () => {
  const root = makeWorkspace();
  try {
    write(root, 'src/project/workbench.json', { fonts: { links: [LINK], trials: [TRIAL] } });
    write(
      root,
      'src/project/icons.ts',
      [
        'export const icons: Record<string, string> = {',
        "  'project-star': '<path d=\"M1 1h22\"/>',",
        '};',
        '',
      ].join('\n'),
    );
    write(root, 'src/tsconfig.json', {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        strict: true,
        noEmit: true,
      },
      include: ['project/**/*.ts'],
    });
    await buildWorkbench({ root, toolchain: repoRoot });
    for (const name of ['index.html', 'preview.html']) {
      const html = readFileSync(join(root, 'public', name), 'utf8');
      assert.ok(html.includes('family=Nunito'), `${name} carries the project font link`);
      assert.equal(html.includes('family=Manrope'), false, `${name} dropped the default link`);
    }
    const source = readFileSync(join(root, 'src', 'index.html'), 'utf8');
    assert.ok(source.includes('family=Manrope'), 'the source document is never rewritten');
    const js = readFileSync(join(root, 'public', 'build', 'workbench.js'), 'utf8');
    assert.ok(js.includes('project-star'));
    assert.ok(js.includes('nunito-nunito'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench fails with VALIDATION on an invalid project config', async () => {
  const root = makeWorkspace();
  try {
    write(root, 'src/project/workbench.json', { fonts: { trials: [] } });
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) =>
        error instanceof WorkbenchBuildError &&
        error.code === EXIT.VALIDATION &&
        error.message.includes('fonts.trials must be a non-empty array'),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('buildWorkbench tells an older shell to upgrade before using fonts.links', async () => {
  const root = makeWorkspace();
  try {
    write(root, 'src/index.html', '<!doctype html><html data-workbench-view="catalog"></html>\n');
    write(root, 'src/project/workbench.json', { fonts: { links: [LINK] } });
    await assert.rejects(
      () => buildWorkbench({ root, toolchain: repoRoot }),
      (error) =>
        error instanceof WorkbenchBuildError &&
        error.code === EXIT.USAGE &&
        error.message.includes('run "workbench.mjs upgrade"'),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('spacing evidence resolves a specimen that carries the measured class itself', () => {
  const child = { id: 'child' };
  const specimen = {
    matches: (selector) => selector === '.pt-overview',
    querySelector: (selector) => (selector === '.inner' ? child : null),
  };
  assert.equal(resolveTarget(specimen, '.pt-overview'), specimen);
  assert.equal(resolveTarget(specimen, '.inner'), child);
  assert.equal(resolveTarget(specimen, '.absent'), null);
  const throwing = {
    matches: () => {
      throw new SyntaxError('bad selector');
    },
    querySelector: () => null,
  };
  assert.equal(resolveTarget(throwing, '::bad'), null);
});

test('the shipped scaffold documents carry the project font region', () => {
  for (const name of ['index.html', 'preview.html']) {
    const html = readFileSync(
      join(repoRoot, 'src/skills/kami-design-prototype/assets/scaffold', name),
      'utf8',
    );
    assert.ok(html.includes(FONT_REGION_START) && html.includes(FONT_REGION_END), name);
  }
});
