import assert from 'node:assert/strict';
import console from 'node:console';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { runCli } from '../src/cli/index.ts';
import { checkEngine, ENGINE_STAMP, installEngine } from '../src/shared/engine-install.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { ENGINE_VERSION } from '../src/shared/version.ts';

const RESOURCES = {
  'scripts/token-engine.mjs': '#!/usr/bin/env node\nconsole.log("engine A");\n',
  'templates/tokens/primitive/color.tokens.json': '{}\n',
  'templates/visualizer/document.html': '<!doctype html>\n',
  'templates/diagnostic-report/document.html': '<!doctype html>\n',
  'templates/kami-ui/presentation.css': '.kami-ui {}\n',
  'templates/configs/biome.json': '{}\n',
  'assets/tokens.config.example.json': '{}\n',
};

function write(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

/** A fake packaged skill and an empty consumer project. */
function fixture() {
  const base = mkdtempSync(join(tmpdir(), 'engine-install-'));
  const sourceRoot = join(base, 'skill');
  const root = join(base, 'project');
  for (const [rel, content] of Object.entries(RESOURCES)) write(sourceRoot, rel, content);
  write(root, 'package.json', '{}\n');
  write(root, 'design/tokens/primitive/color.tokens.json', '{ "authored": true }\n');
  const engineDir = join(root, '.kami-design', 'tools', 'token-engine');
  return { base, sourceRoot, root, engineDir, options: { root, sourceRoot, version: '2.0.0' } };
}

async function capture(run) {
  const out = [];
  const err = [];
  const log = console.log;
  const error = console.error;
  console.log = (line) => out.push(String(line));
  console.error = (line) => err.push(String(line));
  try {
    return { code: await run(), stdout: out.join('\n'), stderr: err.join('\n') };
  } finally {
    console.log = log;
    console.error = error;
  }
}

test('the engine reports the package version', async () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(ENGINE_VERSION, pkg.version);
  const result = await capture(() => runCli(['--version']));
  assert.equal(result.code, EXIT.OK);
  assert.equal(result.stdout.trim(), pkg.version);
});

test('install copies every engine resource, stamps it, and is then current', () => {
  const { base, engineDir, options } = fixture();
  try {
    assert.equal(checkEngine(options).state, 'missing');
    const result = installEngine(options);
    assert.equal(result.code, EXIT.OK);
    assert.equal(result.action, 'installed');
    for (const [rel, content] of Object.entries(RESOURCES)) {
      assert.equal(readFileSync(join(engineDir, rel), 'utf8'), content, rel);
    }
    const stamp = JSON.parse(readFileSync(join(engineDir, ENGINE_STAMP), 'utf8'));
    assert.equal(stamp.version, '2.0.0');
    assert.equal(typeof stamp.hash, 'string');
    const status = checkEngine(options);
    assert.equal(status.state, 'current');
    assert.equal(status.installedVersion, '2.0.0');
    assert.equal(installEngine(options).action, 'none', 'a second install changes nothing');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('an outdated copy is refused without --upgrade and replaced with it', () => {
  const { base, sourceRoot, root, engineDir, options } = fixture();
  try {
    installEngine(options);
    write(engineDir, 'notes.txt', 'kept by the project\n');
    write(
      sourceRoot,
      'scripts/token-engine.mjs',
      '#!/usr/bin/env node\nconsole.log("engine B");\n',
    );
    write(sourceRoot, 'templates/diagnostic-report/no-findings.html', '<p></p>\n');
    const newer = { ...options, version: '2.1.0' };
    const status = checkEngine(newer);
    assert.equal(status.state, 'outdated');
    assert.equal(status.installedVersion, '2.0.0');
    assert.equal(status.packageVersion, '2.1.0');

    const refused = installEngine(newer);
    assert.equal(refused.code, EXIT.REFUSAL);
    assert.equal(refused.action, 'refused');
    assert.ok(refused.error.includes('--upgrade'));
    assert.ok(
      readFileSync(join(engineDir, 'scripts/token-engine.mjs'), 'utf8').includes('engine A'),
    );

    const planned = installEngine({ ...newer, upgrade: true, dryRun: true });
    assert.equal(planned.action, 'upgraded');
    assert.ok(
      readFileSync(join(engineDir, 'scripts/token-engine.mjs'), 'utf8').includes('engine A'),
      'a dry run writes nothing',
    );

    const upgraded = installEngine({ ...newer, upgrade: true });
    assert.equal(upgraded.code, EXIT.OK);
    assert.equal(upgraded.action, 'upgraded');
    assert.ok(
      readFileSync(join(engineDir, 'scripts/token-engine.mjs'), 'utf8').includes('engine B'),
    );
    assert.ok(existsSync(join(engineDir, 'templates/diagnostic-report/no-findings.html')));
    assert.equal(checkEngine(newer).state, 'current');
    assert.equal(checkEngine(newer).installedVersion, '2.1.0');
    assert.equal(readFileSync(join(engineDir, 'notes.txt'), 'utf8'), 'kept by the project\n');
    assert.equal(
      readFileSync(join(root, 'design/tokens/primitive/color.tokens.json'), 'utf8'),
      '{ "authored": true }\n',
      'authored tokens are never touched',
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a copy with no stamp is unstamped and needs --upgrade', () => {
  const { base, engineDir, options } = fixture();
  try {
    installEngine(options);
    rmSync(join(engineDir, ENGINE_STAMP));
    assert.equal(checkEngine(options).state, 'unstamped');
    assert.equal(checkEngine(options).installedVersion, null);
    assert.equal(installEngine(options).code, EXIT.REFUSAL);
    assert.equal(installEngine({ ...options, upgrade: true }).action, 'upgraded');
    assert.equal(checkEngine(options).state, 'current');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a copy from a newer package is reported as newer and never downgraded', () => {
  const { base, engineDir, options } = fixture();
  try {
    installEngine({ ...options, version: '3.0.0' });
    write(engineDir, 'scripts/token-engine.mjs', '#!/usr/bin/env node\nconsole.log("engine Z");\n');
    assert.equal(checkEngine(options).state, 'newer');
    const result = installEngine({ ...options, upgrade: true });
    assert.equal(result.code, EXIT.REFUSAL);
    assert.ok(
      readFileSync(join(engineDir, 'scripts/token-engine.mjs'), 'utf8').includes('engine Z'),
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a line-ending-only difference in the installed script is not outdated', () => {
  const { base, engineDir, options } = fixture();
  try {
    installEngine(options);
    write(
      engineDir,
      'scripts/token-engine.mjs',
      RESOURCES['scripts/token-engine.mjs'].split('\n').join('\r\n'),
    );
    assert.equal(checkEngine(options).state, 'current');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('install fails clearly when the package is incomplete', () => {
  const { base, sourceRoot, engineDir, options } = fixture();
  try {
    rmSync(join(sourceRoot, 'templates', 'kami-ui'), { recursive: true });
    const result = installEngine(options);
    assert.equal(result.code, EXIT.GENERIC);
    assert.ok(result.error.includes('templates/kami-ui'));
    assert.equal(existsSync(engineDir), false);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('the install command parses strictly and --check writes nothing', async () => {
  const { base, root, engineDir } = fixture();
  try {
    const check = await capture(() => runCli(['install', '--root', root, '--check', '--json']));
    assert.equal(check.code, EXIT.OK);
    assert.equal(JSON.parse(check.stdout).state, 'missing');
    assert.equal(existsSync(engineDir), false);
    assert.equal(
      (await capture(() => runCli(['install', '--root', root, '--bogus']))).code,
      EXIT.USAGE,
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
