import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runAudit } from '../src/shared/audit.ts';
import { runBuild } from '../src/shared/build.ts';
import { runDiagnose } from '../src/shared/diagnose.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { runExtract } from '../src/shared/extract.ts';
import { runFigma } from '../src/shared/figma.ts';
import { runGenerate } from '../src/shared/generate.ts';
import { getArg, isMainModule } from '../src/shared/paths.ts';
import { runRoute } from '../src/shared/route.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const engineEntry = join(repoRoot, 'src', 'cli', 'index.ts');

test('isMainModule identifies only the exact executing module', () => {
  assert.equal(isMainModule(import.meta.url), true);
  assert.equal(isMainModule('file:///nonexistent/target.ts'), false);
  assert.equal(isMainModule(pathToFileURL(join(repoRoot, 'src', 'shared', 'paths.ts')).href), false);
});

test('helper import from a similarly named consumer never runs the CLI', () => {
  const dir = mkdtempSync(join(tmpdir(), 'engine-import-'));
  try {
    for (const name of ['index.mjs', 'myindex.mjs', 'audit.mjs']) {
      const consumer = join(dir, name);
      writeFileSync(
        consumer,
        [
          `const { spacingScale } = await import(${JSON.stringify(pathToFileURL(engineEntry).href)});`,
          `const group = spacingScale(4);`,
          `console.log('SENTINEL ' + Object.keys(group).filter((key) => key !== '$type').length);`,
          '',
        ].join('\n'),
        'utf8',
      );
      const run = spawnSync(process.execPath, ['--experimental-strip-types', '--no-warnings', '--import', pathToFileURL(join(repoRoot, 'test', 'loader.mjs')).href, consumer], {
        encoding: 'utf8',
      });
      assert.equal(run.status, 0, `${name} exit: ${run.stderr}`);
      assert.match(run.stdout.trim(), /^SENTINEL \d+$/, `${name} stdout: ${run.stdout}`);
      assert.equal(run.stdout.includes('Usage: token-engine'), false, `${name} ran the CLI`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('direct source execution still dispatches help', () => {
  const run = spawnSync(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', '--import', pathToFileURL(join(repoRoot, 'test', 'loader.mjs')).href, engineEntry, '--help'],
    { encoding: 'utf8' },
  );
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Usage: token-engine/);
});

test('getArg returns value and treats adjacent flags as absence', () => {
  assert.equal(getArg(['--spec', 'style.json'], '--spec'), 'style.json');
  assert.equal(getArg(['--spec', '--force'], '--spec'), undefined);
  assert.equal(getArg(['--spec', '--force'], '--spec', 'fallback.json'), 'fallback.json');
  assert.equal(getArg(['--force'], '--spec', 'fallback.json'), 'fallback.json');
});

test('runGenerate, runAudit, runBuild, runExtract, runFigma execute through program seam', async () => {
  const genCode = runGenerate(['--help']);
  assert.equal(genCode, 0);

  const auditCode = runAudit(['--help']);
  assert.equal(auditCode, 0);

  const buildCode = await runBuild(['--help']);
  assert.equal(buildCode, 0);

  const extractCode = await runExtract(['--help']);
  assert.equal(extractCode, 0);

  const figmaCode = runFigma(['--help']);
  assert.equal(figmaCode, 0);

  const figmaErrCode = runFigma([]);
  assert.equal(figmaErrCode, EXIT.USAGE);

  const routeCode = runRoute(['--help']);
  assert.equal(routeCode, 0);

  const diagnoseCode = runDiagnose(['--help']);
  assert.equal(diagnoseCode, 0);
});
