import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { runSync } from '../src/cli/commands/sync.ts';
import { scaffoldConfigs } from '../src/shared/scaffold.ts';

// A fresh setup is assembled the way the skill instructs, then checked with
// the real tools. It lives under .smoke-run/ so the tools resolve their
// packages from this checkout's node_modules.
const repoRoot = process.cwd();
const SKILL = join(repoRoot, 'src', 'skills', 'kami-design-token-setup');
const TEMPLATES = join(SKILL, 'templates');
const CONFIGS = join(repoRoot, 'src', 'shared', 'templates', 'configs');
const SEEDS = join(repoRoot, 'src', 'shared', 'templates', 'tokens');
const WORKSPACE_TEMPLATE = join(
  repoRoot,
  'src',
  'shared',
  'templates',
  'design-workspace',
  'workspace.md',
);
// Deliberately not the defaults, so a hardcoded path in a template shows up.
const PATHS = { tokens: 'design/tokens', out: 'dist/tokens', styles: 'app/styles' };
const PLACEHOLDERS = ['__STYLES_ROOT__', '__OUT_DIR__'];
const TOOLS = {
  prettier: ['prettier', 'bin', 'prettier.cjs'],
  stylelint: ['stylelint', 'bin', 'stylelint.mjs'],
  sass: ['sass', 'sass.js'],
  biome: ['@biomejs', 'biome', 'bin', 'biome'],
};

function write(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

function substitute(text) {
  return text.split('__STYLES_ROOT__').join(PATHS.styles).split('__OUT_DIR__').join(PATHS.out);
}

function config(name) {
  return readFileSync(join(CONFIGS, name), 'utf8').split('\r\n').join('\n');
}

function tool(name, args, cwd) {
  const result = spawnSync(
    process.execPath,
    [join(repoRoot, 'node_modules', ...TOOLS[name]), ...args],
    {
      cwd,
      encoding: 'utf8',
    },
  );
  return { code: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}

async function quietly(run) {
  const log = console.log;
  const error = console.error;
  console.log = () => {};
  console.error = () => {};
  try {
    return await run();
  } finally {
    console.log = log;
    console.error = error;
  }
}

function newRoot() {
  const base = join(repoRoot, '.smoke-run');
  mkdirSync(base, { recursive: true });
  return mkdtempSync(join(base, 'setup-templates-'));
}

/** Assemble a fresh Sass setup with the chosen formatter, then build its tokens. */
async function makeSetup(formatter) {
  const root = newRoot();
  write(
    root,
    'package.json',
    `${JSON.stringify({ name: 'fresh-setup', private: true, type: 'module' }, null, 2)}\n`,
  );
  cpSync(SEEDS, join(root, PATHS.tokens), { recursive: true });
  cpSync(join(TEMPLATES, 'styles'), join(root, PATHS.styles), { recursive: true });
  const bridge = relative(
    join(root, PATHS.styles, 'abstracts'),
    join(root, PATHS.out, 'tokens.scss'),
  )
    .split(sep)
    .join('/');
  write(
    root,
    `${PATHS.styles}/abstracts/_variables.scss`,
    `@forward '${bridge.startsWith('.') ? bridge : `./${bridge}`}';\n`,
  );
  assert.equal(
    scaffoldConfigs({
      root,
      formatter,
      linter: 'stylelint',
      css: 'sass',
      stylesRoot: PATHS.styles,
      outDir: PATHS.out,
    }).code,
    0,
  );
  // The engine copy is vendored runtime and the hub index is created by setup.
  write(
    root,
    '.kami-design/tools/token-engine/scripts/token-engine.mjs',
    'const   bundled = "not formatted"  ;;\n',
  );
  write(root, '.kami-design/workspace.md', readFileSync(WORKSPACE_TEMPLATE, 'utf8'));
  const code = await quietly(() =>
    runSync([
      '--root',
      root,
      '--tokens',
      join(root, PATHS.tokens),
      '--out',
      join(root, PATHS.out),
      '--theme',
      'all',
      '--force',
    ]),
  );
  assert.equal(code, 0, 'the seed tokens audit and build');
  assert.ok(existsSync(join(root, PATHS.tokens, '.token-engine-audit.json')));
  return root;
}

function extractBemPattern(text, label) {
  const start = text.indexOf('^(?:[a-z]');
  assert.notEqual(start, -1, `${label} carries the BEM class pattern`);
  const end = text.indexOf(')$', start);
  assert.notEqual(end, -1, `${label} BEM class pattern is terminated`);
  return text.slice(start, end + 2);
}

test('a fresh Prettier setup passes its own format check, Stylelint and a Sass compile', async () => {
  const root = await makeSetup('prettier');
  try {
    const format = tool('prettier', ['--check', '.'], root);
    assert.equal(format.code, 0, format.output);

    const lint = tool('stylelint', [`${PATHS.styles}/**/*.scss`], root);
    assert.equal(lint.code, 0, lint.output);

    const compiled = tool('sass', ['--no-source-map', `${PATHS.styles}/main.scss`], root);
    assert.equal(compiled.code, 0, compiled.output);
    assert.ok(compiled.output.includes('var(--component-button-bg)'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a fresh Biome setup passes biome check with no schema-version notice', async () => {
  const root = await makeSetup('biome');
  try {
    const check = tool('biome', ['check', '.'], root);
    assert.equal(check.code, 0, check.output);
    assert.equal(check.output.includes('schema version does not match'), false, check.output);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the Sass Stylelint template still rejects hex colours and non-BEM classes', async () => {
  const root = await makeSetup('prettier');
  try {
    write(root, `${PATHS.styles}/components/_bad.scss`, '.primaryButton {\n  color: #fff;\n}\n');
    const lint = tool('stylelint', [`${PATHS.styles}/**/*.scss`], root);
    assert.notEqual(lint.code, 0);
    assert.ok(lint.output.includes('color-no-hex'), lint.output);
    assert.ok(lint.output.includes('Expected a BEM class'), lint.output);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the plain-CSS Stylelint template lints BEM CSS and exempts vendor files', () => {
  const root = newRoot();
  try {
    assert.equal(
      scaffoldConfigs({
        root,
        formatter: 'none',
        linter: 'stylelint',
        css: 'css',
        stylesRoot: PATHS.styles,
        outDir: PATHS.out,
      }).code,
      0,
    );
    write(
      root,
      `${PATHS.styles}/components/button.css`,
      [
        '.button {',
        '  display: inline-flex;',
        '  color: var(--semantic-color-text-primary);',
        '}',
        '',
        '.button--primary {',
        '  background-color: var(--component-button-bg);',
        '}',
        '',
      ].join('\n'),
    );
    write(root, `${PATHS.styles}/vendors/lib.css`, '.SomeLib {\n  color: #fff;\n}\n');
    write(root, `${PATHS.out}/tokens.css`, '.Generated{color:#ffffff}\n');
    const good = tool('stylelint', ['**/*.css'], root);
    assert.equal(good.code, 0, good.output);

    write(root, `${PATHS.styles}/components/bad.css`, '.primaryButton {\n  color: #fff;\n}\n');
    const bad = tool('stylelint', ['**/*.css'], root);
    assert.notEqual(bad.code, 0);
    assert.ok(bad.output.includes('color-no-hex'), bad.output);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('config templates use only the two documented placeholders and no hardcoded output folder', () => {
  const names = readdirSync(CONFIGS);
  assert.ok(names.length >= 6);
  for (const name of names) {
    const text = config(name);
    const used = text.match(new RegExp('__[A-Z][A-Z_]*__', 'g')) ?? [];
    for (const placeholder of used) {
      assert.ok(
        PLACEHOLDERS.includes(placeholder),
        `${name} uses unknown placeholder ${placeholder}`,
      );
    }
    assert.equal(text.includes('build'), false, `${name} hardcodes a build folder`);
    assert.equal(
      new RegExp('__[A-Z][A-Z_]*__').test(substitute(text)),
      false,
      `${name} keeps a placeholder after substitution`,
    );
  }
  const defaults = readFileSync(join(SKILL, 'references', 'detection-and-defaults.md'), 'utf8');
  for (const flag of ['--styles-root', '--out', 'scaffold']) {
    assert.ok(defaults.includes(flag), `detection-and-defaults.md documents ${flag}`);
  }
});

test('the BEM class pattern is identical in both Stylelint templates and the Sass reference', () => {
  const scss = extractBemPattern(config('stylelint.config.mjs'), 'stylelint.config.mjs');
  const css = extractBemPattern(config('stylelint.css.config.mjs'), 'stylelint.css.config.mjs');
  const reference = extractBemPattern(
    readFileSync(join(SKILL, 'references', 'sass-7-1-bem.md'), 'utf8'),
    'sass-7-1-bem.md',
  );
  assert.equal(css, scss);
  assert.equal(reference, scss);
});

test('scaffold can write every packaged config template, with no placeholder left', () => {
  const combos = [
    { formatter: 'prettier', linter: 'stylelint', css: 'sass', transformer: 'postcss' },
    { formatter: 'biome', linter: 'stylelint', css: 'css', transformer: 'none' },
    { formatter: 'none', linter: 'stylelint', css: 'tailwind', transformer: 'postcss' },
  ];
  const written = new Set();
  for (const combo of combos) {
    const root = newRoot();
    try {
      const result = scaffoldConfigs({
        root,
        ...combo,
        stylesRoot: PATHS.styles,
        outDir: PATHS.out,
      });
      assert.equal(result.code, 0);
      for (const file of result.files) {
        const text = readFileSync(file.path, 'utf8').split('\r\n').join('\n');
        assert.equal(new RegExp('__[A-Z][A-Z_]*__').test(text), false, file.path);
        for (const name of readdirSync(CONFIGS)) {
          if (substitute(config(name)) === text) written.add(name);
        }
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
  assert.deepEqual([...written].sort(), readdirSync(CONFIGS).sort());
});

test('the Tailwind Stylelint config accepts Tailwind v4 syntax and still rejects hex colours', () => {
  const root = newRoot();
  try {
    assert.equal(
      scaffoldConfigs({
        root,
        formatter: 'none',
        linter: 'stylelint',
        css: 'tailwind',
        stylesRoot: PATHS.styles,
        outDir: PATHS.out,
      }).code,
      0,
    );
    write(
      root,
      `${PATHS.styles}/main.css`,
      [
        "@import 'tailwindcss';",
        '',
        '@theme inline {',
        '  --color-canvas: var(--semantic-color-bg-canvas);',
        '  --color-text-primary: var(--semantic-color-text-primary);',
        '}',
        '',
      ].join('\n'),
    );
    const good = tool('stylelint', ['**/*.css'], root);
    assert.equal(good.code, 0, good.output);

    write(root, `${PATHS.styles}/bad.css`, '.button {\n  color: #fff;\n}\n');
    const bad = tool('stylelint', ['**/*.css'], root);
    assert.notEqual(bad.code, 0);
    assert.ok(bad.output.includes('color-no-hex'), bad.output);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the PostCSS configs load and enable the expected plugin', async () => {
  for (const [css, plugin] of [
    ['sass', 'autoprefixer'],
    ['tailwind', '@tailwindcss/postcss'],
  ]) {
    const root = newRoot();
    try {
      const result = scaffoldConfigs({
        root,
        formatter: 'none',
        linter: 'none',
        css,
        transformer: 'postcss',
      });
      assert.equal(result.code, 0);
      assert.deepEqual(
        result.files.map((file) => file.status),
        ['written'],
      );
      const loaded = await import(pathToFileURL(join(root, 'postcss.config.mjs')).href);
      assert.deepEqual(Object.keys(loaded.default.plugins), [plugin]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test('the instructions use the engine for configs and keep no hand-copied template', () => {
  const instructions = [
    readFileSync(join(SKILL, 'SKILL.md'), 'utf8'),
    ...readdirSync(join(SKILL, 'references')).map((name) =>
      readFileSync(join(SKILL, 'references', name), 'utf8'),
    ),
  ].join('\n');
  assert.equal(instructions.includes('templates/configs/'), false);
  assert.equal(instructions.includes('__STYLES_ROOT__'), false);
  assert.ok(instructions.includes('templates/styles/'));
  assert.equal(instructions.includes('target-README'), false);
  for (const option of [
    '--formatter biome',
    '--css tailwind',
    '--css css',
    '--transformer postcss',
  ]) {
    assert.ok(instructions.includes(option), `the instructions show ${option}`);
  }
  for (const command of ['install --root . --check', '--upgrade']) {
    assert.ok(instructions.includes(command), `the instructions show ${command}`);
  }
  assert.equal(existsSync(join(TEMPLATES, 'configs')), false);
});
