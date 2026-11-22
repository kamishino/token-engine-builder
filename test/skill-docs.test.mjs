import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runGenerate } from '../src/cli/commands/generate.ts';
import * as engine from '../src/cli/index.ts';
import { APPLICATION_TARGET_FIELDS } from '../src/shared/design-workspace.ts';
import { routeProject } from '../src/shared/route.ts';
import { MISSING_TOKENS_NEXT } from '../src/shared/tokens.ts';
import { WEBSITE_EVIDENCE_LABELS } from '../src/shared/website-plan.ts';
import { SITEMAP_REVIEW_USAGE } from '../src/skills/kami-design-site-plan/scripts/sitemap-review.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

function walkFiles(dir, predicate) {
  const found = [];
  if (!statSync(dir, { throwIfNoEntry: false })) return found;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walkFiles(full, predicate));
    else if (predicate(entry.name)) found.push(full);
  }
  return found;
}

test('engine snippets in kami-design-tokens docs only use exported helpers', () => {
  const refsDir = join(repoRoot, 'src', 'skills', 'kami-design-tokens', 'references');
  const destructurePattern = new RegExp(
    'const\\s*\\{([\\s\\S]*?)\\}\\s*=\\s*await\\s+import\\(',
    'g',
  );
  const documented = new Set();
  for (const file of readdirSync(refsDir).filter((name) => name.endsWith('.md'))) {
    const content = readFileSync(join(refsDir, file), 'utf8');
    for (const match of content.matchAll(destructurePattern)) {
      for (const name of match[1].split(',')) {
        const identifier = name.trim().split(':')[0].trim();
        if (identifier !== '') documented.add(identifier);
      }
    }
  }
  const skillMd = readFileSync(
    join(repoRoot, 'src', 'skills', 'kami-design-tokens', 'SKILL.md'),
    'utf8',
  );
  const helpersLine = skillMd.split('\n').find((line) => line.includes('pure helpers'));
  assert.ok(helpersLine, 'SKILL.md lists the engine helper names');
  for (const match of helpersLine.matchAll(new RegExp('`([A-Za-z]+)`', 'g'))) {
    documented.add(match[1]);
  }
  assert.ok(documented.size > 0, 'found documented engine helpers');
  for (const name of documented) {
    assert.ok(
      name in engine,
      `documentation uses ${name}, which ../src/cli/index.ts does not export`,
    );
  }
});

test('spacing-evidence import in agent-authoring matches every shipped example', () => {
  const doc = readFileSync(
    join(repoRoot, 'src', 'skills', 'kami-design-prototype', 'references', 'agent-authoring.md'),
    'utf8',
  );
  const docSpec = doc.match(
    new RegExp("import\\s*\\{\\s*appendSpacingEvidence\\s*\\}\\s*from\\s*'([^']+)'"),
  );
  assert.ok(docSpec, 'agent-authoring.md shows the spacing-evidence import');
  const examples = walkFiles(
    join(repoRoot, 'src', 'skills', 'kami-design-prototype', 'assets', 'examples'),
    (name) => name.endsWith('.specimens.ts'),
  );
  assert.ok(examples.length > 0, 'shipped examples exist');
  for (const example of examples) {
    const content = readFileSync(example, 'utf8');
    assert.ok(
      content.includes(`from '${docSpec[1]}'`),
      `${example} imports spacing-evidence via "${docSpec[1]}"`,
    );
  }
});

test('every kami-design-token-setup mention in engine code names who runs it', () => {
  const codeFiles = [
    ...walkFiles(join(repoRoot, 'src', 'shared'), (name) => name.endsWith('.ts')),
    ...walkFiles(join(repoRoot, 'src', 'cli'), (name) => name.endsWith('.ts')),
  ];
  for (const file of codeFiles) {
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      if (line.includes('kami-design-token-setup')) {
        assert.ok(
          line.toLowerCase().includes('human'),
          `${file}: "${line.trim()}" names kami-design-token-setup without saying who runs it`,
        );
      }
    }
  }
  assert.ok(MISSING_TOKENS_NEXT.includes('ask the human'));
});

test('kami-design-tokens docs no longer tell agents to re-run generate on an authored tree', () => {
  const docs = walkFiles(join(repoRoot, 'src', 'skills', 'kami-design-tokens'), (name) =>
    name.endsWith('.md'),
  );
  for (const doc of docs) {
    assert.ok(
      !readFileSync(doc, 'utf8').includes('re-run `token-engine generate`'),
      `${doc} still prescribes re-running token-engine generate`,
    );
  }
});

test('sitemap-review serve usage mentions snapshot exports', () => {
  assert.ok(SITEMAP_REVIEW_USAGE.includes('snapshot exports'));
});

test('skill docs never cite agent-unrunnable plan helpers', () => {
  const docs = walkFiles(join(repoRoot, 'src', 'skills'), (name) => name.endsWith('.md'));
  for (const doc of docs) {
    const content = readFileSync(doc, 'utf8');
    assert.ok(
      !content.includes('websitePlanMetadata('),
      `${doc} cites websitePlanMetadata(), which agents cannot run`,
    );
    assert.ok(
      !content.includes('readWebsitePlan('),
      `${doc} cites readWebsitePlan(), which agents cannot run`,
    );
  }
});

test('sitemap-review.mjs commands cited in site-plan docs exist in usage', () => {
  const docs = walkFiles(join(repoRoot, 'src', 'skills', 'kami-design-site-plan'), (name) =>
    name.endsWith('.md'),
  );
  const firstLine = SITEMAP_REVIEW_USAGE.split('\n')[0];
  for (const doc of docs) {
    const content = readFileSync(doc, 'utf8');
    for (const match of content.matchAll(new RegExp('sitemap-review\\.mjs ([a-z-]+)', 'g'))) {
      assert.ok(
        firstLine.includes(match[1]),
        `${doc} cites "sitemap-review.mjs ${match[1]}", absent from the usage command list`,
      );
    }
  }
});

test('setup and tokens SKILL.md agree on the Application target fields', () => {
  const setupMd = readFileSync(
    join(repoRoot, 'src', 'skills', 'kami-design-token-setup', 'SKILL.md'),
    'utf8',
  );
  for (const field of APPLICATION_TARGET_FIELDS) {
    assert.ok(
      setupMd.includes(`\`${field.label}`),
      `kami-design-token-setup SKILL.md never names ${field.label} in a backticked field entry`,
    );
  }
  const tokensMd = readFileSync(
    join(repoRoot, 'src', 'skills', 'kami-design-tokens', 'SKILL.md'),
    'utf8',
  );
  assert.ok(tokensMd.includes('Application target'));
});

test('prototype and tokens docs spell the same adoption handoff', () => {
  const handoff = '.kami-design/handoffs/<prototype-name>-tokens.md';
  for (const file of [
    join(
      repoRoot,
      'src',
      'skills',
      'kami-design-prototype',
      'references',
      'trials-and-feedback.md',
    ),
    join(repoRoot, 'src', 'skills', 'kami-design-tokens', 'references', 'workbench-evidence.md'),
  ]) {
    const doc = readFileSync(file, 'utf8');
    assert.ok(doc.includes(handoff), `${file} does not name ${handoff}`);
    assert.ok(doc.includes('revision-brief.md'), `${file} does not name revision-brief.md`);
  }
});

test('the shared handoff template keeps the sections the instructions name', () => {
  const template = readFileSync(
    join(repoRoot, 'src', 'shared', 'templates', 'design-workspace', 'handoff.md'),
    'utf8',
  );
  for (const heading of ['## Inputs', '## Approval evidence', '## Result']) {
    assert.ok(template.includes(heading), `handoff.md lost the "${heading}" section`);
  }
});

test('the documented evidence labels match the website-plan validator vocabulary', () => {
  const entry = readFileSync(
    join(repoRoot, 'src', 'shared', 'templates', 'design-workspace', 'entry.md'),
    'utf8',
  );
  const section = entry.slice(entry.indexOf('## Evidence labels'));
  const labels = section
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) => line.split('|')[1].trim().replace(/`/g, ''));
  assert.deepEqual(labels, [...WEBSITE_EVIDENCE_LABELS]);
});

test('skill docs use one evidence vocabulary and point at its definition', () => {
  for (const doc of walkFiles(join(repoRoot, 'src', 'skills'), (name) => name.endsWith('.md'))) {
    assert.ok(
      !readFileSync(doc, 'utf8').includes('observed, inferred'),
      `${doc} still uses the retired "observed, inferred" vocabulary`,
    );
  }
  const planning = readFileSync(
    join(
      repoRoot,
      'src',
      'skills',
      'kami-design-site-plan',
      'references',
      'planning-and-handoff.md',
    ),
    'utf8',
  );
  assert.ok(planning.includes('templates/design-workspace/entry.md'));
});

test('the shared workspace entry points at conventions.md, which owns folder roles', () => {
  const sharedDir = join(repoRoot, 'src', 'shared', 'templates', 'design-workspace');
  const entry = readFileSync(join(sharedDir, 'entry.md'), 'utf8');
  assert.ok(entry.includes('conventions.md'), 'entry.md never names conventions.md');
  const conventions = readFileSync(join(sharedDir, 'conventions.md'), 'utf8');
  assert.ok(
    conventions.includes('## Folder roles for new consumer artifacts'),
    'conventions.md lost the folder-roles heading',
  );
});

test('agents/openai.yaml short_description stays within its 60-character budget', () => {
  for (const skill of readdirSync(join(repoRoot, 'src', 'skills'), { withFileTypes: true })) {
    if (!skill.isDirectory()) continue;
    const yaml = readFileSync(
      join(repoRoot, 'src', 'skills', skill.name, 'agents', 'openai.yaml'),
      'utf8',
    );
    const match = yaml.match(/^ {2}short_description:\s*(['"])([\s\S]*?)\1\s*$/m);
    assert.ok(match, `${skill.name}/agents/openai.yaml has no quoted short_description`);
    assert.ok(
      match[2].length <= 60,
      `${skill.name} short_description is ${match[2].length} characters (budget 60)`,
    );
  }
});

test('route state.tokens facts behind the tokens route instruction are real', () => {
  const empty = mkdtempSync(join(tmpdir(), 'route-state-empty-'));
  try {
    assert.equal(routeProject({ root: empty }).state.tokens.status, 'missing');
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }

  const dir = mkdtempSync(join(tmpdir(), 'route-state-present-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(
      specPath,
      readFileSync('src/shared/assets/tokens.config.example.json', 'utf8'),
      'utf8',
    );
    assert.equal(runGenerate(['--spec', specPath, '--out', join(dir, 'tokens')]), 0);
    const tokens = routeProject({ root: dir }).state.tokens;
    assert.equal(tokens.status, 'present');
    assert.ok(tokens.themes.length > 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const tokensMd = readFileSync(
    join(repoRoot, 'src', 'skills', 'kami-design-tokens', 'SKILL.md'),
    'utf8',
  );
  assert.ok(tokensMd.includes('state.tokens.status'));
});
