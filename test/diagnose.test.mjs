import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runAudit } from '../src/cli/commands/audit.ts';
import { runBuild } from '../src/cli/commands/build.ts';
import { diagnoseDesignSystem } from '../src/shared/diagnose.ts';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { resolveSystemPaths } from '../src/shared/system-state.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

test('diagnoseDesignSystem reports spec-missing and routing nextActions on empty directory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-empty-'));
  try {
    const paths = resolveSystemPaths(dir);
    const diagnosis = diagnoseDesignSystem(dir, paths);
    assert.equal(diagnosis.state.spec.status, 'missing');
    assert.ok(diagnosis.findings.some((f) => f.id === 'spec-missing'));
    const extractAction = diagnosis.nextActions.find((a) => a.skill === 'extract');
    assert.ok(extractAction !== undefined);
    assert.ok(extractAction.command.includes('token-engine.mjs extract'));
    assert.ok(extractAction.command.includes('<skill-root>'));
    assert.doesNotMatch(extractAction.command, /~\/\.agents/);
    const styleAction = diagnosis.nextActions.find((a) => a.skill === 'kami-design-tokens');
    assert.ok(styleAction !== undefined);
    assert.equal(styleAction.command, undefined);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test('diagnoseDesignSystem reports spec-invalid with scriptless token-style nextAction', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-invalid-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    const specData = JSON.parse(readFileSync(exampleSpec, 'utf8'));
    specData.palette.push({
      role: 'primary',
      name: 'crimson',
      anchor: { l: 0.5, c: 0.2, h: 25, alpha: 1 },
    });
    writeFileSync(specPath, JSON.stringify(specData, null, 2), 'utf8');

    const paths = resolveSystemPaths(dir, { spec: specPath });
    const diagnosis = diagnoseDesignSystem(dir, paths);
    assert.equal(diagnosis.state.spec.status, 'invalid');
    assert.ok(diagnosis.findings.some((f) => f.id === 'spec-invalid'));
    const styleAction = diagnosis.nextActions.find((a) => a.skill === 'kami-design-tokens');
    assert.ok(styleAction !== undefined);
    assert.equal(styleAction.command, undefined);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem flags low-contrast override with audit-fail and remedy', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-remedy-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    const specData = JSON.parse(readFileSync(exampleSpec, 'utf8'));
    specData.overrides = {
      light: {
        'semantic.color.text.tertiary': '{color.neutral.200}',
      },
    };
    writeFileSync(specPath, JSON.stringify(specData, null, 2), 'utf8');

    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    const paths = resolveSystemPaths(dir, { spec: specPath, tokens: tokensDir });
    const diagnosis = diagnoseDesignSystem(dir, paths);

    const auditFinding = diagnosis.findings.find((f) => f.id.startsWith('audit-fail-'));
    assert.ok(auditFinding !== undefined);
    assert.equal(auditFinding.severity, 'error');
    assert.ok(auditFinding.evidence.some((e) => e.includes('remedy:')));
    assert.ok(diagnosis.nextActions.some((a) => a.skill === 'audit'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem reports healthy tree with no error findings', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-healthy-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');

    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);
    assert.equal(runAudit(['--tokens', tokensDir, '--spec', specPath]), 0);

    const buildDir = join(dir, 'build');
    const buildCode = await runBuild([
      '--tokens',
      tokensDir,
      '--out',
      buildDir,
      '--theme',
      'light',
      '--spec',
      specPath,
    ]);
    assert.equal(buildCode, 0);

    const paths = resolveSystemPaths(dir, { spec: specPath, tokens: tokensDir, build: buildDir });
    const diagnosis = diagnoseDesignSystem(dir, paths);

    const errors = diagnosis.findings.filter((f) => f.severity === 'error');
    assert.equal(errors.length, 0);
    assert.ok(diagnosis.nextActions.some((a) => a.skill === 'diagnose'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem treats a missing recipe over an authored tree as optional', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-no-recipe-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const buildDir = join(dir, 'build');
    assert.equal(runGenerate(['--spec', exampleSpec, '--out', tokensDir]), 0);
    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all']), 0);
    assert.equal(
      await runBuild(['--tokens', tokensDir, '--out', buildDir, '--theme', 'all']),
      0,
    );

    const paths = resolveSystemPaths(dir, { tokens: tokensDir, build: buildDir });
    const diagnosis = diagnoseDesignSystem(dir, paths);

    const specFinding = diagnosis.findings.find((f) => f.id === 'spec-missing');
    assert.ok(specFinding);
    assert.equal(specFinding.severity, 'info');
    assert.equal(
      diagnosis.findings.some((f) => f.id === 'spec-missing' && f.severity === 'error'),
      false,
    );
    assert.equal(
      diagnosis.nextActions.some((a) => a.skill === 'generate' || a.skill === 'extract'),
      false,
    );
    assert.ok(diagnosis.nextActions.some((a) => a.skill === 'diagnose'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem points contrast and coverage gaps at authored token sources', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-authored-'));
  try {
    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', exampleSpec, '--out', tokensDir]), 0);

    const darkFile = join(tokensDir, 'themes', 'dark', 'semantic', 'color.tokens.json');
    const dark = JSON.parse(readFileSync(darkFile, 'utf8'));
    dark.semantic.color.text.secondary = { $value: '{color.neutral.800}', $type: 'color' };
    writeFileSync(darkFile, JSON.stringify(dark, null, 2), 'utf8');

    const paths = resolveSystemPaths(dir, { tokens: tokensDir, build: join(dir, 'build') });
    const diagnosis = diagnoseDesignSystem(dir, paths);

    const auditFinding = diagnosis.findings.find((f) => f.id.startsWith('audit-fail-'));
    assert.ok(auditFinding);
    assert.match(auditFinding.next, /authored baseline|theme overlay/);
    assert.match(auditFinding.next, /tokens/);
    assert.equal(auditFinding.next.includes('overrides'), false);
    assert.ok(diagnosis.nextActions.some((a) => a.skill === 'audit'));
    for (const action of diagnosis.nextActions) {
      assert.equal((action.command ?? '').includes('generate'), false);
      assert.equal((action.command ?? '').includes('overrides'), false);
    }
    const coverage = diagnosis.findings.find((f) => f.id === 'component-coverage');
    if (coverage !== undefined) {
      assert.equal(coverage.next.includes('generate'), false);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem proposes generate into the actual empty destination when a tree is missing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-propose-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'authored');
    const paths = resolveSystemPaths(dir, { spec: specPath, tokens: tokensDir });

    const diagnosis = diagnoseDesignSystem(dir, paths);
    const generate = diagnosis.nextActions.find((a) => a.skill === 'generate');
    assert.ok(generate?.command);
    assert.ok(generate.command.includes(tokensDir));
    assert.ok(generate.command.includes(specPath));
    assert.equal(generate.command.includes('tokens.config.json --out tokens'), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem build advice names the inspected token and build paths', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-custom-paths-'));
  try {
    const tokensDir = join(dir, 'design', 'tokens');
    const buildDir = join(dir, 'dist-tokens');
    assert.equal(runGenerate(['--spec', exampleSpec, '--out', tokensDir]), 0);
    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all']), 0);
    assert.equal(await runBuild(['--tokens', tokensDir, '--out', buildDir, '--theme', 'all']), 0);
    rmSync(join(buildDir, 'components.md'));
    writeFileSync(join(buildDir, 'theme.css'), '/* emptied by hand */\n', 'utf8');

    const paths = resolveSystemPaths(dir, { tokens: tokensDir, build: buildDir });
    const { findings } = diagnoseDesignSystem(dir, paths);

    const ids = ['build-incomplete', 'css-provenance-tampered', 'design-drift', 'profile-coverage'];
    for (const id of ids) {
      const finding = findings.find((f) => f.id === id);
      assert.ok(finding !== undefined, `expected a ${id} finding`);
      assert.ok(finding.next.includes(`--tokens "${tokensDir}"`), `${id}: ${finding.next}`);
      assert.ok(finding.next.includes(`--out "${buildDir}`), `${id}: ${finding.next}`);
      assert.equal(finding.next.includes('--tokens tokens '), false, `${id}: ${finding.next}`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseDesignSystem recommends a rebuild when a required artifact is missing from a mostly complete build', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-missing-required-'));
  try {
    const tokensDir = join(dir, 'tokens');
    const buildDir = join(dir, 'build');
    assert.equal(runGenerate(['--spec', exampleSpec, '--out', tokensDir]), 0);
    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all']), 0);
    assert.equal(await runBuild(['--tokens', tokensDir, '--out', buildDir, '--theme', 'all']), 0);
    rmSync(join(buildDir, 'DESIGN.md'));

    const paths = resolveSystemPaths(dir, { tokens: tokensDir, build: buildDir });
    const diagnosis = diagnoseDesignSystem(dir, paths);

    assert.ok(diagnosis.findings.some((f) => f.id === 'build-incomplete'));
    assert.ok(
      diagnosis.nextActions.some((a) => a.skill === 'build'),
      `expected a build next action, got: ${diagnosis.nextActions.map((a) => a.skill).join(', ')}`,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
