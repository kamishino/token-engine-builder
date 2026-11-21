import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { syncSkillPackages } from '../scripts/build-engine.mjs';
import {
  APPLICATION_TARGET_FIELDS,
  HANDOFF_COLUMNS,
  isReviewBlockEnd,
  PROTOTYPE_COLUMNS,
  reviewBlockMarkers,
  reviewBlockStart,
  reviewDescriptorLinks,
  STRUCTURAL_PLAN_FIELDS,
  WORKSPACE_SECTIONS,
} from '../src/shared/design-workspace.ts';
import { readWorkspaceObservation } from '../src/skills/kami-design-guide/scripts/lib/workspace-observation.ts';
import { scaffoldReviewWorkspace } from '../src/skills/kami-design-site-plan/scripts/lib/review-workspace.ts';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const templatePath = join(
  repoRoot,
  'src',
  'shared',
  'templates',
  'design-workspace',
  'workspace.md',
);

function templateSections() {
  const lines = readFileSync(templatePath, 'utf8').split('\n');
  const headings = [];
  const bySection = new Map();
  let current = null;
  for (const line of lines) {
    const h2 = /^## (.+)$/.exec(line);
    if (h2 !== null) {
      current = (h2[1] ?? '').trim();
      headings.push(current);
      bySection.set(current, []);
      continue;
    }
    if (/^# /.test(line)) {
      current = null;
      continue;
    }
    if (current !== null) bySection.get(current).push(line);
  }
  return { headings, bySection };
}

test('shared section titles match the hub index template headings in order', () => {
  const { headings } = templateSections();
  assert.deepEqual(headings, Object.values(WORKSPACE_SECTIONS));
});

test('shared field labels match the template bullets and table headers', () => {
  const { bySection } = templateSections();
  const bulletLabels = (section) =>
    (bySection.get(section) ?? [])
      .map((line) => /^\s*[-*]\s+([^:]+):/.exec(line)?.[1]?.trim())
      .filter((label) => label !== undefined);
  assert.deepEqual(
    bulletLabels(WORKSPACE_SECTIONS.applicationTarget),
    APPLICATION_TARGET_FIELDS.map((field) => field.label),
  );
  for (const field of APPLICATION_TARGET_FIELDS) {
    assert.ok(
      field.kind === 'text' || field.kind === 'path',
      `${field.label} declares a value kind`,
    );
    if (field.label === 'Status' || field.label === 'Build command') {
      assert.equal(field.kind, 'text', `${field.label} records text`);
    } else {
      assert.equal(field.kind, 'path', `${field.label} records a path`);
    }
  }
  assert.deepEqual(bulletLabels(WORKSPACE_SECTIONS.structuralPlan), [...STRUCTURAL_PLAN_FIELDS]);

  const headerCells = (section) => {
    const row = (bySection.get(section) ?? []).find((line) => line.trimStart().startsWith('|'));
    assert.ok(row, `template has a table under "${section}"`);
    return row
      .split('|')
      .map((cell) => cell.trim())
      .filter((cell) => cell !== '');
  };
  assert.deepEqual(headerCells(WORKSPACE_SECTIONS.prototypes), [...PROTOTYPE_COLUMNS]);
  assert.deepEqual(headerCells(WORKSPACE_SECTIONS.handoffs), [...HANDOFF_COLUMNS]);
});

test('review block markers round-trip names through start and end detectors', () => {
  const { start, end } = reviewBlockMarkers('home');
  assert.equal(start, '<!-- sitemap-review:home:start -->');
  assert.equal(end, '<!-- sitemap-review:home:end -->');
  assert.equal(reviewBlockStart(start), 'home');
  assert.equal(reviewBlockStart('<!--  sitemap-review:home:start  -->'), 'home');
  assert.equal(reviewBlockStart(end), undefined);
  assert.equal(reviewBlockStart('plain text'), undefined);
  assert.equal(isReviewBlockEnd(end), true);
  assert.equal(isReviewBlockEnd('<!--  sitemap-review:home:end  -->'), true);
  assert.equal(isReviewBlockEnd(start), false);
  assert.equal(isReviewBlockEnd('plain text'), false);
});

test('reviewDescriptorLinks accepts a full descriptor and rejects the rest', () => {
  const descriptor = {
    kind: 'sitemap-review-workspace',
    schemaVersion: 1,
    name: 'home',
    planPath: '../site-plan.md',
    workspacePath: '../..',
    selectedStyle: 'neutral-light',
    extra: 'ignored',
  };
  assert.deepEqual(reviewDescriptorLinks(descriptor), {
    planPath: '../site-plan.md',
    workspacePath: '../..',
  });
  assert.equal(reviewDescriptorLinks({ ...descriptor, kind: 'something-else' }), undefined);
  assert.equal(reviewDescriptorLinks({ ...descriptor, schemaVersion: 2 }), undefined);
  assert.equal(reviewDescriptorLinks({ ...descriptor, planPath: '' }), undefined);
  assert.equal(reviewDescriptorLinks('not an object'), undefined);
  assert.equal(reviewDescriptorLinks(null), undefined);
});

test('a hub block written by the site-plan writer is found by the guide reader', async () => {
  const stage = mkdtempSync(join(tmpdir(), 'design-workspace-stage-'));
  const tmp = mkdtempSync(join(tmpdir(), 'design-workspace-'));
  try {
    syncSkillPackages(join(repoRoot, 'src', 'skills'), join(stage, 'stage'), [
      'kami-design-site-plan',
    ]);
    const packageRoot = join(stage, 'stage', 'kami-design-site-plan');
    const planDir = join(tmp, 'plan');
    mkdirSync(planDir, { recursive: true });
    const planPath = join(planDir, 'site-plan.md');
    const plan = {
      kind: 'website-plan',
      schemaVersion: 1,
      title: 'Probe site',
      entry: 'home',
      pages: [{ id: 'home', label: 'Home', type: 'landing', required: true, reason: 'Entry' }],
      flows: [],
      trialPageIds: ['home'],
    };
    writeFileSync(
      planPath,
      `# Probe\n\n\`\`\`json\n${JSON.stringify(plan, null, 2)}\n\`\`\`\n`,
      'utf8',
    );

    const hub = join(tmp, 'hub');
    await scaffoldReviewWorkspace({ planPath, workspace: hub, name: 'probe', packageRoot });

    const observation = readWorkspaceObservation(hub);
    const review = observation.artifacts.find((artifact) => artifact.kind === 'review-workspace');
    assert.ok(review, 'guide reports the scaffolded review workspace');
    assert.equal(review.existence, 'present');
    const linkedPlan = observation.artifacts.find((artifact) => artifact.kind === 'plan');
    assert.ok(linkedPlan, 'guide observes the review-linked plan');
    assert.notEqual(linkedPlan.resolvedPath, null);
  } finally {
    rmSync(stage, { recursive: true, force: true });
    rmSync(tmp, { recursive: true, force: true });
  }
});
