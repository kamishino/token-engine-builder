import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { EXIT } from '../src/shared/exit-codes.ts';
import { runWorkbench } from '../src/skills/kami-design-prototype/scripts/workbench.ts';
import { WorkbenchBuildError } from '../src/workbench/workbench-build.ts';
import { scaffoldWorkbench } from '../src/workbench/workbench-scaffold.ts';
import {
  listShellFiles,
  readShellStatus,
  SCAFFOLD_STAMP,
  upgradeShell,
  writeScaffoldStamp,
} from '../src/workbench/workbench-shell.ts';

const SHELL = {
  'components/main.js': 'export const main = 1;\n',
  'components/icons.js': 'export const icons = 1;\n',
  'styles/main.css': 'body { margin: 0; }\n',
  'tokens/shell/primitive.tokens.json': '{}\n',
  'index.html': '<!doctype html>\n',
};
const PROJECT = {
  'project/index.ts': 'export const starter = 1;\n',
  'tokens/sandbox/primitive.tokens.json': '{ "sandbox": true }\n',
};

function write(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

/** A fake packaged skill plus a workspace scaffolded (and stamped) from it. */
function fixture({ stamped = true } = {}) {
  const base = mkdtempSync(join(tmpdir(), 'workbench-shell-'));
  const skillRoot = join(base, 'skill');
  const root = join(base, 'workspace');
  for (const [rel, content] of Object.entries({ ...SHELL, ...PROJECT })) {
    write(skillRoot, `assets/scaffold/${rel}`, content);
    write(root, `src/${rel}`, content);
  }
  if (stamped) writeScaffoldStamp(root, join(skillRoot, 'assets', 'scaffold'), 'booking');
  return { base, skillRoot, root };
}

function stateOf(status, path) {
  return status.files.find((file) => file.path === path)?.state;
}

async function capture(run) {
  const logs = [];
  const errors = [];
  const log = console.log;
  const error = console.error;
  console.log = (line) => logs.push(String(line));
  console.error = (line) => errors.push(String(line));
  try {
    return { code: await run(), stdout: logs.join('\n'), stderr: errors.join('\n') };
  } finally {
    console.log = log;
    console.error = error;
  }
}

test('listShellFiles excludes the project-owned roots', () => {
  const { base, skillRoot } = fixture();
  try {
    assert.deepEqual(
      listShellFiles(join(skillRoot, 'assets', 'scaffold')),
      Object.keys(SHELL).sort(),
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a freshly stamped workspace is entirely current', () => {
  const { base, skillRoot, root } = fixture();
  try {
    const status = readShellStatus({ root, skillRoot });
    assert.equal(status.stamped, true);
    assert.equal(status.example, 'booking');
    assert.equal(status.revision, status.packageRevision);
    assert.ok(status.files.every((file) => file.state === 'current'));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('status tells outdated, edited and missing shell files apart and writes nothing', () => {
  const { base, skillRoot, root } = fixture();
  try {
    write(skillRoot, 'assets/scaffold/components/main.js', 'export const main = 2;\n');
    write(root, 'src/components/icons.js', 'export const icons = "project edit";\n');
    rmSync(join(root, 'src', 'styles', 'main.css'));
    const stampBefore = readFileSync(join(root, SCAFFOLD_STAMP), 'utf8');
    const status = readShellStatus({ root, skillRoot });
    assert.equal(stateOf(status, 'components/main.js'), 'outdated');
    assert.equal(stateOf(status, 'components/icons.js'), 'edited');
    assert.equal(stateOf(status, 'styles/main.css'), 'missing');
    assert.equal(stateOf(status, 'index.html'), 'current');
    assert.notEqual(status.revision, status.packageRevision);
    assert.equal(readFileSync(join(root, SCAFFOLD_STAMP), 'utf8'), stampBefore);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a line-ending-only difference is not an edit', () => {
  const { base, skillRoot, root } = fixture();
  try {
    write(root, 'src/components/main.js', 'export const main = 1;\r\n');
    assert.equal(stateOf(readShellStatus({ root, skillRoot }), 'components/main.js'), 'current');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('upgrade replaces outdated files, adds missing ones, keeps edits and never touches project files', () => {
  const { base, skillRoot, root } = fixture();
  try {
    write(skillRoot, 'assets/scaffold/components/main.js', 'export const main = 2;\n');
    write(skillRoot, 'assets/scaffold/components/new-shell.js', 'export const added = 1;\n');
    write(skillRoot, 'assets/scaffold/project/index.ts', 'export const starter = 2;\n');
    write(root, 'src/components/icons.js', 'export const icons = "project edit";\n');
    write(root, 'src/project/index.ts', 'export const mine = true;\n');

    const preview = upgradeShell({ root, skillRoot, dryRun: true });
    assert.deepEqual(preview.replaced, ['components/main.js']);
    assert.deepEqual(preview.added, ['components/new-shell.js']);
    assert.equal(
      readFileSync(join(root, 'src/components/main.js'), 'utf8'),
      SHELL['components/main.js'],
      'dry run writes nothing',
    );

    const result = upgradeShell({ root, skillRoot });
    assert.deepEqual(result.replaced, ['components/main.js']);
    assert.deepEqual(result.added, ['components/new-shell.js']);
    assert.deepEqual(result.kept, ['components/icons.js']);
    assert.equal(
      readFileSync(join(root, 'src/components/main.js'), 'utf8'),
      'export const main = 2;\n',
    );
    assert.ok(existsSync(join(root, 'src/components/new-shell.js')));
    assert.equal(
      readFileSync(join(root, 'src/components/icons.js'), 'utf8'),
      'export const icons = "project edit";\n',
    );
    assert.equal(
      readFileSync(join(root, 'src/project/index.ts'), 'utf8'),
      'export const mine = true;\n',
    );

    const after = readShellStatus({ root, skillRoot });
    assert.equal(after.revision, after.packageRevision);
    assert.equal(after.example, 'booking');
    assert.equal(
      stateOf(after, 'components/icons.js'),
      'edited',
      'a kept edit still reads as edited',
    );
    assert.ok(
      after.files.every((file) => file.path === 'components/icons.js' || file.state === 'current'),
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('upgrade refuses, changing nothing, when an edited shell file also changed in the package', () => {
  const { base, skillRoot, root } = fixture();
  try {
    write(skillRoot, 'assets/scaffold/components/icons.js', 'export const icons = 2;\n');
    write(skillRoot, 'assets/scaffold/components/main.js', 'export const main = 2;\n');
    write(root, 'src/components/icons.js', 'export const icons = "project edit";\n');
    assert.throws(
      () => upgradeShell({ root, skillRoot }),
      (error) =>
        error instanceof WorkbenchBuildError &&
        error.code === EXIT.REFUSAL &&
        error.message.includes('components/icons.js') &&
        error.message.includes('project input'),
    );
    assert.equal(
      readFileSync(join(root, 'src/components/main.js'), 'utf8'),
      SHELL['components/main.js'],
      'no file is replaced when the upgrade is refused',
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('an unstamped workspace reports different files, refuses upgrade, and --adopt only stamps', () => {
  const { base, skillRoot, root } = fixture({ stamped: false });
  try {
    write(root, 'src/components/icons.js', 'export const icons = "unknown origin";\n');
    const status = readShellStatus({ root, skillRoot });
    assert.equal(status.stamped, false);
    assert.equal(status.revision, null);
    assert.equal(stateOf(status, 'components/icons.js'), 'different');

    assert.throws(
      () => upgradeShell({ root, skillRoot }),
      (error) =>
        error instanceof WorkbenchBuildError &&
        error.code === EXIT.REFUSAL &&
        error.message.includes('--adopt'),
    );
    assert.equal(existsSync(join(root, SCAFFOLD_STAMP)), false);

    const adopted = upgradeShell({ root, skillRoot, adopt: true });
    assert.equal(adopted.adopted, true);
    assert.deepEqual(adopted.replaced, []);
    assert.equal(
      readFileSync(join(root, 'src/components/icons.js'), 'utf8'),
      'export const icons = "unknown origin";\n',
      'adopt changes no workspace file',
    );
    const after = readShellStatus({ root, skillRoot });
    assert.equal(after.stamped, true);
    assert.equal(stateOf(after, 'components/icons.js'), 'edited');
    assert.equal(stateOf(after, 'components/main.js'), 'current');
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('status and upgrade refuse a directory that is not a workspace', () => {
  const base = mkdtempSync(join(tmpdir(), 'workbench-shell-none-'));
  try {
    const { skillRoot } = fixture();
    assert.throws(
      () => readShellStatus({ root: base, skillRoot }),
      (error) => error instanceof WorkbenchBuildError && error.code === EXIT.USAGE,
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('scaffold stamps a new workspace with the example it started from', () => {
  const base = mkdtempSync(join(tmpdir(), 'workbench-shell-scaffold-'));
  try {
    const skillRoot = join(process.cwd(), 'skills', 'kami-design-prototype');
    const root = join(base, 'workspace');
    scaffoldWorkbench({ root, skillRoot, example: 'booking' });
    const status = readShellStatus({ root, skillRoot });
    assert.equal(status.stamped, true);
    assert.equal(status.example, 'booking');
    assert.ok(status.files.length > 20);
    assert.ok(status.files.every((file) => file.state === 'current'));
    assert.ok(status.files.every((file) => !file.path.startsWith('project/')));
    assert.ok(status.files.every((file) => !file.path.startsWith('tokens/sandbox/')));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('the status and upgrade commands print their report and parse strictly', async () => {
  const base = mkdtempSync(join(tmpdir(), 'workbench-shell-cli-'));
  try {
    const skillRoot = join(process.cwd(), 'skills', 'kami-design-prototype');
    const root = join(base, 'workspace');
    scaffoldWorkbench({ root, skillRoot });
    void skillRoot;

    const text = await capture(() => runWorkbench(['status', '--root', root]));
    assert.equal(text.code, EXIT.OK);
    assert.ok(text.stdout.startsWith('scaffold revision: '));

    const json = await capture(() => runWorkbench(['status', '--root', root, '--json']));
    assert.equal(json.code, EXIT.OK);
    assert.equal(JSON.parse(json.stdout).stamped, true);

    const dry = await capture(() => runWorkbench(['upgrade', '--root', root, '--dry-run']));
    assert.equal(dry.code, EXIT.OK);
    assert.ok(dry.stdout.includes('shell file(s) would be replaced'));

    assert.equal((await capture(() => runWorkbench(['status']))).code, EXIT.USAGE);
    assert.equal(
      (await capture(() => runWorkbench(['upgrade', '--root', root, '--bogus']))).code,
      EXIT.USAGE,
    );
    assert.equal(
      (await capture(() => runWorkbench(['status', '--root', join(base, 'absent')]))).code,
      EXIT.USAGE,
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
