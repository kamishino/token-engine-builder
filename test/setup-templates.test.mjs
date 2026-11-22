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
import { runSync } from '../src/cli/commands/sync.ts';

// A fresh setup is assembled the way the skill instructs, then checked with
// the real tools. It lives under .smoke-run/ so the tools resolve their
// packages from this checkout's node_modules.
const repoRoot = process.cwd();
const SKILL = join(repoRoot, 'src', 'skills', 'kami-design-token-setup');
const TEMPLATES = join(SKILL, 'templates');
const CONFIGS = join(TEMPLATES, 'configs');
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
  write(root, 'stylelint.config.mjs', substitute(config('stylelint.config.mjs')));
  if (formatter === 'prettier') {
    write(root, '.prettierrc.json', substitute(config('.prettierrc.json')));
    write(root, '.prettierignore', substitute(config('.prettierignore')));
  } else {
    write(root, 'biome.json', substitute(config('biome.json')));
  }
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
    write(root, 'stylelint.config.mjs', substitute(config('stylelint.css.config.mjs')));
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
  for (const placeholder of PLACEHOLDERS) {
    assert.ok(defaults.includes(placeholder), `detection-and-defaults.md documents ${placeholder}`);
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

test('every config template and the starter tree are named in the instructions', () => {
  const instructions = [
    readFileSync(join(SKILL, 'SKILL.md'), 'utf8'),
    ...readdirSync(join(SKILL, 'references')).map((name) =>
      readFileSync(join(SKILL, 'references', name), 'utf8'),
    ),
  ].join('\n');
  for (const name of readdirSync(CONFIGS)) {
    assert.ok(
      instructions.includes(`templates/configs/${name}`),
      `no instruction names templates/configs/${name}`,
    );
  }
  assert.ok(instructions.includes('templates/styles/'));
  assert.equal(existsSync(join(TEMPLATES, 'target-README.md')), false);
  assert.equal(instructions.includes('target-README'), false);
});

test('fork-biome.md points at the template instead of carrying a copy of it', () => {
  const fork = readFileSync(join(SKILL, 'references', 'fork-biome.md'), 'utf8');
  assert.ok(fork.includes('templates/configs/biome.json'));
  assert.equal(fork.includes('"includes"'), false);
  assert.equal(fork.includes('"formatter"'), false);
});
