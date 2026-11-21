import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { parseWebsitePlan, websitePlanMetadata } from '../src/shared/website-plan.ts';
import { readWorkspaceObservation } from '../src/skills/kami-design-guide/scripts/lib/workspace-observation.ts';

const PLAN = {
  kind: 'website-plan',
  schemaVersion: 1,
  title: 'Sample site',
  entry: 'home',
  pages: [
    {
      id: 'home',
      label: 'Home',
      type: 'landing',
      required: true,
      reason: 'SECRET-REASON-TEXT',
      evidence: 'observed',
      content: 'SECRET-CONTENT-TEXT',
    },
  ],
  flows: [],
  trialPageIds: ['home'],
};

function planMarkdown(plan = PLAN) {
  return `# Website Plan\n\nStatus: proposed\n\n\`\`\`json\n${JSON.stringify(plan, null, 2)}\n\`\`\`\n`;
}

function write(file, content) {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content, 'utf8');
}

function legacyHub(root) {
  const hub = join(root, '.kami-design');
  write(join(hub, 'plans', 'site.md'), planMarkdown());
  mkdirSync(join(hub, 'prototypes', 'demo', 'src'), { recursive: true });
  mkdirSync(join(hub, 'prototypes', 'demo', 'public'), { recursive: true });
  mkdirSync(join(hub, 'prototypes', 'demo', 'exports', '20260101T000000Z'), { recursive: true });
  write(
    join(hub, 'prototypes', 'demo', 'reference-analysis.md'),
    [
      '# Reference analysis',
      '',
      '- Structural plan: `.kami-design/plans/site.md`',
      '- Bound plan: `.kami-design/plans/site.md`',
      '- Structural approval: recorded in the plan for the worked sample',
      '- Style acceptance: not recorded',
      '',
    ].join('\n'),
  );
  mkdirSync(join(hub, 'prototypes', 'single', 'src'), { recursive: true });
  write(
    join(hub, 'prototypes', 'single', 'reference-analysis.md'),
    '# Single page\n\nNo structural plan applies.\n',
  );
  mkdirSync(join(hub, 'archive'), { recursive: true });
  write(
    join(hub, 'plans', 'demo', 'review', 'review.json'),
    JSON.stringify(
      {
        kind: 'sitemap-review-workspace',
        schemaVersion: 1,
        name: 'demo',
        planPath: '../../site.md',
        workspacePath: '../../..',
        selectedStyle: 'neutral-light',
      },
      null,
      2,
    ),
  );
  write(
    join(hub, 'workspace.md'),
    [
      '# Design Workspace',
      '',
      '## Application target',
      '',
      '- Status: not configured',
      '- Managed token tree: none',
      '- Compiler of record: none',
      '',
      '## Structural plans',
      '',
      '| Plan | Scope | Status |',
      '| ---- | ----- | ------ |',
      '| `.kami-design/plans/site.md` | `.kami-design/prototypes/demo` worked sample | confirmed for the sample |',
      '',
      '## Prototypes',
      '',
      '| Name | Source | Record | Status |',
      '| ---- | ------ | ------ | ------ |',
      '| demo | `.kami-design/prototypes/demo/src/` | `.kami-design/prototypes/demo/reference-analysis.md` | migrated |',
      '| single | `.kami-design/prototypes/single/src/` | `.kami-design/prototypes/single/reference-analysis.md` | single-page experiment |',
      '',
      '## Handoffs',
      '',
      '| Handoff | From | To | Outcome |',
      '| ------- | ---- | -- | ------- |',
      '| `.kami-design/handoffs/one.md` | migration | workspace owner | moved |',
      '',
      '## Reviews',
      '',
      '<!-- sitemap-review:demo:start -->',
      '- Plan: [plans/site.md](plans/site.md) (revision `abc`)',
      '- Review: [plans/demo/review/](plans/demo/review/) (style `neutral-light`)',
      '<!-- sitemap-review:demo:end -->',
      '',
      '## Archive',
      '',
      '`.kami-design/archive/` preserves inactive history.',
      '',
    ].join('\n'),
  );
  return hub;
}

test('legacy index resolves once, keeps bindings separate and leaks no plan prose', () => {
  const root = mkdtempSync(join(tmpdir(), 'workspace-observation-'));
  try {
    const hub = legacyHub(root);
    const before = readFileSync(join(hub, 'workspace.md'), 'utf8');
    const observation = readWorkspaceObservation(hub);
    const serialized = JSON.stringify(observation);
    assert.ok(!serialized.includes('SECRET-REASON-TEXT'));
    assert.ok(!serialized.includes('SECRET-CONTENT-TEXT'));
    assert.ok(!('approved' in observation));
    assert.deepEqual(
      observation.applicationFields.map((field) => field.name),
      ['Status', 'Managed token tree', 'Compiler of record'],
    );
    assert.equal(
      observation.artifacts.some((artifact) => artifact.kind === 'application-path'),
      false,
    );

    const plan = observation.artifacts.find((artifact) => artifact.kind === 'plan');
    assert.ok(plan, 'indexed plan is observed');
    const expectedRevision = websitePlanMetadata(
      parseWebsitePlan(planMarkdown(), 'site.md'),
    ).planRevision;
    assert.equal(plan.planRevision, expectedRevision);
    assert.equal(plan.recordedStatus, 'confirmed for the sample');
    assert.equal(plan.existence, 'present');

    const demoSource = observation.artifacts.find(
      (artifact) => artifact.kind === 'prototype-source' && artifact.recordedPath.includes('demo'),
    );
    const singleSource = observation.artifacts.find(
      (artifact) =>
        artifact.kind === 'prototype-source' && artifact.recordedPath.includes('single'),
    );
    assert.ok(demoSource && singleSource);

    const associated = observation.relations.filter(
      (relation) => relation.kind === 'associated-plan',
    );
    assert.equal(associated.length, 1);
    assert.equal(associated[0].to, demoSource.id);
    assert.equal(
      associated.some((relation) => relation.to === singleSource.id),
      false,
    );

    const bound = observation.relations.filter((relation) => relation.kind === 'bound-plan');
    assert.equal(bound.length, 1);
    assert.equal(bound[0].from, plan.id);
    assert.equal(bound[0].to, demoSource.id);

    const record = observation.artifacts.find(
      (artifact) => artifact.kind === 'prototype-record' && artifact.recordedPath.includes('demo'),
    );
    assert.ok(record);
    assert.ok(record.recordedFields.some((field) => field.name === 'Structural approval'));
    assert.equal(
      observation.artifacts.some(
        (artifact) =>
          artifact.kind === 'prototype-output' && artifact.recordedPath.includes('demo'),
      ),
      true,
    );
    assert.equal(
      observation.artifacts.some((artifact) => artifact.kind === 'client-exports'),
      true,
    );

    const review = observation.artifacts.find((artifact) => artifact.kind === 'review-workspace');
    assert.ok(review);
    assert.ok(observation.relations.some((relation) => relation.kind === 'review-of'));
    assert.ok(review.recordedFields.some((field) => field.name === 'review.json planPath'));

    assert.ok(observation.artifacts.some((artifact) => artifact.kind === 'handoff'));
    assert.ok(observation.artifacts.some((artifact) => artifact.kind === 'archive'));
    assert.equal(readFileSync(join(hub, 'workspace.md'), 'utf8'), before);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('current template reads Primary plan and a Bound plan column', () => {
  const root = mkdtempSync(join(tmpdir(), 'workspace-observation-'));
  try {
    const hub = join(root, '.kami-design');
    write(join(hub, 'site-plan.md'), planMarkdown());
    mkdirSync(join(hub, 'prototypes', 'demo', 'src'), { recursive: true });
    write(
      join(hub, 'workspace.md'),
      [
        '# Design Workspace',
        '',
        '## Structural plan',
        '',
        '- Primary plan: site-plan.md',
        '- Additional briefs: none',
        '',
        '## Prototypes',
        '',
        '| Name | Source | Record | Bound plan | Status |',
        '| ---- | ------ | ------ | ---------- | ------ |',
        '| demo | prototypes/demo/src/ | — | site-plan.md | authored |',
        '',
      ].join('\n'),
    );
    const observation = readWorkspaceObservation(hub);
    const plan = observation.artifacts.find((artifact) => artifact.kind === 'plan');
    assert.ok(plan);
    assert.equal(plan.resolvedPath, join(hub, 'site-plan.md'));
    assert.ok(plan.planRevision);
    const bound = observation.relations.filter((relation) => relation.kind === 'bound-plan');
    assert.equal(bound.length, 1);
    assert.equal(bound[0].from, plan.id);
    assert.equal(
      observation.warnings.some((warning) => warning.message.includes('Review descriptor')),
      false,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('malformed plan and missing index stay explicit', () => {
  const root = mkdtempSync(join(tmpdir(), 'workspace-observation-'));
  try {
    const hub = join(root, '.kami-design');
    write(join(hub, 'plans', 'broken.md'), '# Broken plan\n\nNo typed block here.\n');
    mkdirSync(join(hub, 'prototypes', 'demo', 'src'), { recursive: true });
    write(
      join(hub, 'workspace.md'),
      [
        '# Design Workspace',
        '',
        '## Structural plans',
        '',
        '| Plan | Scope | Status |',
        '| ---- | ----- | ------ |',
        '| `.kami-design/plans/broken.md` | `.kami-design/prototypes/demo` | draft |',
        '',
        '## Prototypes',
        '',
        '| Name | Source | Record | Status |',
        '| ---- | ------ | ------ | ------ |',
        '| demo | `.kami-design/prototypes/demo/src/` | — | draft |',
        '',
      ].join('\n'),
    );
    const observation = readWorkspaceObservation(hub);
    const plan = observation.artifacts.find((artifact) => artifact.kind === 'plan');
    assert.ok(plan);
    assert.equal(plan.planRevision, null);
    assert.ok(observation.warnings.some((warning) => warning.path.includes('broken.md')));

    const missing = mkdtempSync(join(tmpdir(), 'workspace-observation-empty-'));
    try {
      assert.throws(
        () => readWorkspaceObservation(join(missing, '.kami-design')),
        (error) => error.code === 5,
      );
      mkdirSync(join(missing, '.kami-design'), { recursive: true });
      assert.throws(
        () => readWorkspaceObservation(join(missing, '.kami-design')),
        (error) => error.code === 5 && /missing/.test(error.message),
      );
    } finally {
      rmSync(missing, { recursive: true, force: true });
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('Application target records build command as text and resolves a noted styles root', () => {
  const root = mkdtempSync(join(tmpdir(), 'workspace-observation-'));
  try {
    const hub = join(root, '.kami-design');
    mkdirSync(join(root, 'src', 'styles'), { recursive: true });
    const indexWith = (fields) =>
      ['# Design Workspace', '', '## Application target', '', ...fields, ''].join('\n');
    write(
      join(hub, 'workspace.md'),
      indexWith([
        '- Status: configured',
        '- Authored token root: none',
        '- Token engine: none',
        '- Build command: npm run tokens:build',
        '- Derived outputs: none',
        '- Styles root: ../src/styles (Sass 7-1)',
        '- Bootstrap recipe (optional): none',
      ]),
    );
    const observation = readWorkspaceObservation(hub);
    assert.deepEqual(
      observation.applicationFields.map((field) => field.name),
      [
        'Status',
        'Authored token root',
        'Token engine',
        'Build command',
        'Derived outputs',
        'Styles root',
        'Bootstrap recipe (optional)',
      ],
    );
    const applicationPaths = observation.artifacts.filter(
      (artifact) => artifact.kind === 'application-path',
    );
    assert.equal(applicationPaths.length, 1);
    const styles = applicationPaths[0];
    assert.ok(styles.label.startsWith('styles-root'));
    assert.equal(styles.owner, 'kami-design-token-setup');
    assert.equal(styles.recordedPath, '../src/styles (Sass 7-1)');
    assert.equal(styles.resolvedPath, join(root, 'src', 'styles'));
    assert.equal(
      applicationPaths.some(
        (artifact) =>
          artifact.label.includes('build-command') ||
          artifact.recordedPath === 'npm run tokens:build',
      ),
      false,
    );

    write(
      join(hub, 'workspace.md'),
      indexWith(['- Status: configured', '- Build command: none', '- Styles root: none']),
    );
    const noneObserved = readWorkspaceObservation(hub);
    assert.deepEqual(
      noneObserved.applicationFields.map((field) => field.name),
      ['Status', 'Build command', 'Styles root'],
    );
    assert.equal(
      noneObserved.artifacts.some((artifact) => artifact.kind === 'application-path'),
      false,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('fenced examples are ignored and an index symlink is refused', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'workspace-observation-'));
  try {
    const hub = join(root, '.kami-design');
    write(
      join(hub, 'workspace.md'),
      [
        '# Design Workspace',
        '',
        '## Structural plan',
        '',
        '```text',
        '## Prototypes',
        '| Name | Source | Record | Status |',
        '| ---- | ------ | ------ | ------ |',
        '| fake | fake/src/ | fake.md | fake |',
        '```',
        '',
        '- Primary plan: none',
        '',
      ].join('\n'),
    );
    const observation = readWorkspaceObservation(hub);
    assert.equal(
      observation.artifacts.some((artifact) => artifact.label === 'fake'),
      false,
    );
    assert.equal(observation.artifacts.filter((artifact) => artifact.kind === 'plan').length, 0);

    const linked = join(root, '.kami-design-link');
    try {
      symlinkSync(hub, linked, 'junction');
    } catch {
      t.diagnostic('symlink creation is not permitted here; root-symlink refusal unverified');
      return;
    }
    assert.throws(
      () => readWorkspaceObservation(linked),
      (error) => error.code === 3,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
