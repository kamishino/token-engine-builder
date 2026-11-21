import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { syncSkillPackages } from '../scripts/build-engine.mjs';
import { scaffoldReviewWorkspace } from '../src/skills/kami-design-site-plan/scripts/lib/review-workspace.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

function stagedPackageRoot() {
  const root = mkdtempSync(join(tmpdir(), 'review-rollback-pkg-'));
  syncSkillPackages(join(repoRoot, 'src', 'skills'), join(root, 'stage'), [
    'kami-design-site-plan',
  ]);
  return { root, packageRoot: join(root, 'stage', 'kami-design-site-plan') };
}

const staged = stagedPackageRoot();
after(() => rmSync(staged.root, { recursive: true, force: true }));

const PAGES = [{ id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' }];

function fixturePlan() {
  const root = mkdtempSync(join(tmpdir(), 'review-rollback-'));
  const planPath = join(root, 'site-plan.md');
  const doc = {
    kind: 'website-plan',
    schemaVersion: 1,
    title: 'Rollback site',
    entry: 'home',
    pages: PAGES,
    flows: [],
    trialPageIds: ['home'],
  };
  writeFileSync(
    planPath,
    `# Rollback\n\n\`\`\`json\n${JSON.stringify(doc, null, 2)}\n\`\`\`\n`,
    'utf8',
  );
  return { root, planPath };
}

test('a caught publication failure restores owned sources and derived output', async () => {
  const fixture = fixturePlan();
  const review = await scaffoldReviewWorkspace({
    planPath: fixture.planPath,
    workspace: join(fixture.root, 'hub'),
    packageRoot: staged.packageRoot,
  });
  const base = `http://127.0.0.1:${new URL('http://127.0.0.1:1').port}`;
  void base;
  const primitive = join(
    review.root,
    'src',
    'styles',
    'neutral-light',
    'tokens',
    'primitive',
    'base.tokens.json',
  );
  const publicFile = join(review.root, 'public', 'sitemap.html');
  const descriptor = join(review.root, 'review.json');
  const before = {
    primitive: readFileSync(primitive, 'utf8'),
    public: readFileSync(publicFile, 'utf8'),
    descriptor: readFileSync(descriptor, 'utf8'),
  };
  const pageTypes = JSON.parse(readFileSync(join(review.root, 'src', 'page-types.json'), 'utf8'));

  const script = join(fixture.root, 'inject.mjs');
  writeFileSync(
    script,
    `import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const realRename = fs.renameSync;
let injected = false;
fs.renameSync = (from, to) => {
  const target = String(to).split('\\\\').join('/');
  const source = String(from).split('\\\\').join('/');
  if (!injected && source.includes('.sitemap-review-build-') && target.endsWith('/public')) {
    injected = true;
    const error = new Error('injected publication failure');
    error.code = 'EIO';
    throw error;
  }
  return realRename(from, to);
};
syncBuiltinESMExports();
const { saveReviewPresentation } = await import(${JSON.stringify(pathToFileURL(join(repoRoot, 'src', 'skills', 'kami-design-site-plan', 'scripts', 'lib', 'review-workspace.ts')).href)});
const root = process.argv[2];
const request = JSON.parse(process.argv[3]);
try {
  await saveReviewPresentation({ root, request });
  console.log(JSON.stringify({ outcome: 'success' }));
} catch (error) {
  console.log(JSON.stringify({ outcome: 'failed', message: error?.message ?? String(error) }));
}
`,
    'utf8',
  );

  const baseBody = {
    selectedStyle: 'neutral-light',
    tokenEdits: [
      {
        style: 'neutral-light',
        path: 'primitive.dimension.radius',
        $type: 'dimension',
        $value: { value: 11, unit: 'px' },
      },
    ],
    pageTypes,
  };

  // The request revision must match; read it from a fresh scaffold load.
  const { loadWorkspace, computeLoadedRevision } =
    await import('../src/skills/kami-design-site-plan/scripts/lib/review-workspace.ts');
  const loaded = await loadWorkspace(review.root);
  const run = spawnSync(
    process.execPath,
    [
      '--experimental-strip-types',
      '--no-warnings',
      '--import',
      pathToFileURL(join(repoRoot, 'test', 'loader.mjs')).href,
      script,
      review.root,
      JSON.stringify({ ...baseBody, baseRevision: computeLoadedRevision(loaded) }),
    ],
    { cwd: repoRoot, encoding: 'utf8' },
  );
  assert.equal(run.status, 0, run.stderr);
  const result = JSON.parse(run.stdout.trim().split('\n').at(-1));
  assert.equal(result.outcome, 'failed');
  assert.match(result.message, /injected publication failure/);
  assert.doesNotMatch(result.message, /rollback incomplete/);

  assert.equal(readFileSync(primitive, 'utf8'), before.primitive);
  assert.equal(readFileSync(publicFile, 'utf8'), before.public);
  assert.equal(readFileSync(descriptor, 'utf8'), before.descriptor);
  const leftovers = readFileSync(publicFile, 'utf8');
  assert.ok(leftovers.includes('Rollback site'));
  rmSync(fixture.root, { recursive: true, force: true });
});
