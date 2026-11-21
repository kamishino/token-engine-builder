import assert from 'node:assert/strict';
import console from 'node:console';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { evaluateAudit } from '../src/shared/audit-report.ts';
import { runAudit } from '../src/cli/commands/audit.ts';
import { auditTokens } from '../src/shared/audit.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { checkAuditStamp } from '../src/shared/guard.ts';

test('runAudit fails closed on empty tokens directory and writes no stamp', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-empty-'));
  try {
    const tokensDir = join(dir, 'tokens');
    mkdirSync(tokensDir);
    const code = runAudit(['--tokens', tokensDir]);
    assert.equal(code, EXIT.AUDIT);
    assert.equal(existsSync(join(tokensDir, '.token-engine-audit.json')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runAudit emits structured diagnostics when tokens directory is missing', () => {
  const originalError = console.error;
  const messages = [];
  console.error = (...args) => messages.push(args.join(' '));
  try {
    const code = runAudit(['--tokens', '/nonexistent-tokens-dir-test']);
    assert.equal(code, EXIT.USAGE);
    const output = messages.join('\n');
    assert.match(output, /state: missing-tokens/);
    assert.match(output, /next: initialize tokens/);
    assert.match(output, /why: authored token JSON is the audit input/);
  } finally {
    console.error = originalError;
  }
});

test('runAudit fails closed on theme with missing roles and writes no stamp', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-noroles-'));
  try {
    const tokensDir = join(dir, 'tokens');
    mkdirSync(join(tokensDir, 'semantic'), { recursive: true });
    writeFileSync(
      join(tokensDir, 'semantic', 'light.tokens.json'),
      '{"semantic":{"color":{}}}',
      'utf8',
    );
    const code = runAudit(['--tokens', tokensDir]);
    assert.equal(code, EXIT.AUDIT);
    assert.equal(existsSync(join(tokensDir, '.token-engine-audit.json')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('auditTokens returns a passing report for the generated example tree', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-pass-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate([
      '--spec',
      'src/shared/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);
    const result = evaluateAudit(tokensDir, { theme: 'light', minRatio: 4.5, minApca: 60 });
    assert.equal(result.pass, true);
    assert.equal(result.provenance.status, 'clean');
    assert.equal(result.themes.light.pairs.length, 42);
    assert.ok(result.themes.light.pairs.every((pair) => pair.pass));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runAudit treats an explicit recipe as optional metadata, never as token authority', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-spec-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    const changedSpecPath = join(dir, 'tokens.config-changed.json');
    const specData = JSON.parse(
      readFileSync('src/shared/assets/tokens.config.example.json', 'utf8'),
    );
    writeFileSync(specPath, JSON.stringify(specData, null, 2), 'utf8');
    specData.palette[0].anchor.l = 0.55;
    writeFileSync(changedSpecPath, JSON.stringify(specData, null, 2), 'utf8');

    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);
    const colorPath = join(tokensDir, 'semantic', 'color.tokens.json');
    const authored = readFileSync(colorPath, 'utf8');

    assert.equal(runAudit(['--tokens', tokensDir, '--spec', specPath]), 0);
    assert.equal(existsSync(join(tokensDir, '.token-engine-audit.json')), true);

    // A changed recipe does not invalidate or rewrite the authored tree.
    assert.equal(runAudit(['--tokens', tokensDir, '--spec', changedSpecPath]), 0);
    assert.equal(readFileSync(colorPath, 'utf8'), authored);
    assert.equal(existsSync(join(tokensDir, '.token-engine-audit.json')), true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('auditTokens computes remedy suggestions for failed pairs and includes them in JSON output', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-remedy-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    const specData = JSON.parse(
      readFileSync('src/shared/assets/tokens.config.example.json', 'utf8'),
    );
    specData.overrides = {
      light: {
        'semantic.color.text.tertiary': '{color.neutral.200}',
      },
    };
    writeFileSync(specPath, JSON.stringify(specData, null, 2), 'utf8');

    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    const result = evaluateAudit(tokensDir, { theme: 'light', minRatio: 4.5, minApca: 60 });
    assert.equal(result.pass, false);
    const failedPairs = result.themes.light.pairs.filter((p) => !p.pass);
    assert.ok(failedPairs.length > 0);
    const tertiaryPair = failedPairs.find((p) => p.foreground === 'semantic.color.text.tertiary');
    assert.ok(tertiaryPair !== undefined);
    assert.ok(tertiaryPair.suggestion !== undefined);
    assert.equal(tertiaryPair.suggestion.path, 'semantic.color.text.tertiary');
    assert.notEqual(tertiaryPair.suggestion.alias, '{color.neutral.200}');
    assert.ok(tertiaryPair.suggestion.ratio >= 4.5);
    assert.ok(tertiaryPair.suggestion.apcaLc >= 60);
    assert.equal(tertiaryPair.suggestion.side, 'foreground');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('auditTokens falls back to background suggestion when no foreground step passes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-remedy-bg-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    const specData = JSON.parse(
      readFileSync('src/shared/assets/tokens.config.example.json', 'utf8'),
    );
    specData.overrides = {
      light: {
        'semantic.color.text.primary': '{color.neutral.500}',
        'semantic.color.bg.canvas': '{color.neutral.600}',
      },
    };
    writeFileSync(specPath, JSON.stringify(specData, null, 2), 'utf8');

    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    const result = evaluateAudit(tokensDir, { theme: 'light', minRatio: 4.5, minApca: 60 });
    assert.equal(result.pass, false);
    const primaryPair = result.themes.light.pairs.find(
      (p) =>
        p.foreground === 'semantic.color.text.primary' &&
        p.background === 'semantic.color.bg.canvas',
    );
    assert.ok(primaryPair !== undefined);
    assert.equal(primaryPair.pass, false);
    assert.ok(primaryPair.suggestion !== undefined);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runAudit with --baseline displays before-vs-after delta scorecard', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-delta-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate([
      '--spec',
      'src/shared/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    const baselinePath = join(dir, '.pre-audit-baseline.json');
    const mockBaseline = {
      timestamp: new Date().toISOString(),
      pairs: [
        {
          id: 'app.css::.btn-primary',
          selector: '.btn-primary',
          file: 'app.css',
          fgHex: '#ffffff',
          bgHex: '#38bdf8',
          wcagRatio: 2.85,
          apcaLc: 42.1,
          passWcag: false,
          passApca: false,
          roleTag: 'button',
        },
        {
          id: 'app.css::body',
          selector: 'body',
          file: 'app.css',
          fgHex: '#dae8ea',
          bgHex: '#10131d',
          wcagRatio: 12.5,
          apcaLc: 95.2,
          passWcag: true,
          passApca: true,
          roleTag: 'text.primary',
        },
      ],
      summary: {
        total: 2,
        passWcag: 1,
        failWcag: 1,
        passApca: 1,
        failApca: 1,
        avgRatio: 7.68,
      },
    };
    writeFileSync(baselinePath, JSON.stringify(mockBaseline, null, 2), 'utf8');

    const originalLog = console.log;
    let output = '';
    console.log = (...args) => {
      output += args.join(' ') + '\n';
    };
    try {
      let code = runAudit(['--tokens', tokensDir, '--baseline', baselinePath]);
      assert.equal(code, 0);
      const textOutput = output;
      output = '';
      code = runAudit(['--tokens', tokensDir, '--baseline', baselinePath, '--json']);
      assert.equal(code, 0);
      const json = JSON.parse(output);
      assert.equal(json.deltaScorecard.totalCompared, 2);
      assert.equal(json.deltaScorecard.fixedCount, 1);
      const rows = Object.fromEntries(
        json.deltaScorecard.rows.map((r) => [r.roleOrSelector, r.status]),
      );
      assert.equal(rows['.btn-primary'], 'Fixed by Token Math');
      assert.equal(rows['body'], 'Maintained');
      assert.ok(textOutput.includes('DUAL-AUDIT DELTA SCORECARD'));
      assert.ok(textOutput.includes('.btn-primary'));
      assert.ok(textOutput.includes('Fixed by Token Math'));
      assert.ok(textOutput.includes('Maintained'));
    } finally {
      console.log = originalLog;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('auditTokens fails with code 4 when non-audit component tokens form an alias cycle', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-comp-cycle-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate([
      '--spec',
      'src/shared/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    // Introduce a component-only alias cycle
    writeFileSync(
      join(tokensDir, 'component', 'button.tokens.json'),
      JSON.stringify({
        component: {
          button: {
            bg: { $value: '{component.button.hoverBg}', $type: 'color' },
            hoverBg: { $value: '{component.button.bg}', $type: 'color' },
          },
        },
      }),
      'utf8',
    );

    const result = runAudit(['--tokens', tokensDir]);
    assert.equal(result, EXIT.AUDIT);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('audit stamp records the audited themes and blocks unaudited dark builds', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-coverage-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate([
      '--spec',
      'src/shared/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);

    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'light']), 0);
    const stamp = JSON.parse(
      readFileSync(join(tokensDir, '.token-engine-audit.json'), 'utf8'),
    );
    assert.equal(stamp.version, 2);
    assert.deepEqual(stamp.themes, ['light']);

    // A light-only audit is stale for a dark/all compilation request.
    assert.equal(
      checkAuditStamp(tokensDir, { themes: ['dark'], minRatio: 4.5, minApca: 60 }),
      'fail',
      'missing coverage is not a passing stamp',
    );
    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all']), 0);
    const covered = JSON.parse(
      readFileSync(join(tokensDir, '.token-engine-audit.json'), 'utf8'),
    );
    assert.deepEqual(covered.themes, ['dark', 'high-contrast', 'light']);
    assert.equal(checkAuditStamp(tokensDir, { themes: ['dark', 'light'], minRatio: 4.5, minApca: 60 }), 'pass');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('audit --dry-run computes results without creating or removing a stamp', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-dry-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate([
      '--spec',
      'src/shared/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);
    assert.equal(runAudit(['--tokens', tokensDir, '--dry-run']), 0);
    assert.equal(existsSync(join(tokensDir, '.token-engine-audit.json')), false);

    assert.equal(runAudit(['--tokens', tokensDir]), 0);
    const before = readFileSync(join(tokensDir, '.token-engine-audit.json'), 'utf8');
    writeFileSync(join(tokensDir, 'primitive', 'color.tokens.json'), '{"broken":{}}', 'utf8');
    assert.equal(runAudit(['--tokens', tokensDir, '--dry-run']), EXIT.AUDIT);
    assert.equal(existsSync(join(tokensDir, '.token-engine-audit.json')), true);
    assert.equal(readFileSync(join(tokensDir, '.token-engine-audit.json'), 'utf8'), before);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('auditTokens without a baseline path never borrows a baseline from the working directory', () => {
  const base = mkdtempSync(join(tmpdir(), 'audit-baseline-isolation-'));
  try {
    const foreignDir = join(base, 'foreign');
    const projectDir = join(base, 'project');
    mkdirSync(foreignDir, { recursive: true });
    writeFileSync(
      join(foreignDir, '.pre-audit-baseline.json'),
      JSON.stringify({
        timestamp: new Date().toISOString(),
        pairs: [
          {
            id: 'app.css::.foreign-project',
            selector: '.foreign-project',
            file: 'app.css',
            fgHex: '#ffffff',
            bgHex: '#38bdf8',
            wcagRatio: 2.85,
            apcaLc: 42.1,
            passWcag: false,
            passApca: false,
            roleTag: 'button',
          },
        ],
        summary: { total: 1, passWcag: 0, failWcag: 1, passApca: 0, failApca: 1, avgRatio: 2.85 },
      }),
      'utf8',
    );
    const tokensDir = join(projectDir, 'tokens');
    runGenerate([
      '--spec',
      'src/shared/assets/tokens.config.example.json',
      '--out',
      tokensDir,
    ]);
    const prevCwd = process.cwd();
    let captured = '';
    try {
      process.chdir(foreignDir);
      const result = auditTokens({
        tokensDir,
        theme: 'light',
        log: (m) => {
          captured += (m ?? '') + '\n';
        },
      });
      assert.equal(result.code, 0);
      assert.equal(captured.includes('.foreign-project'), false);
      assert.equal(result.deltaScorecard, undefined);
    } finally {
      process.chdir(prevCwd);
    }
    // Explicit baseline remains the caller's choice.
    const explicit = auditTokens({
      tokensDir,
      theme: 'light',
      baselinePath: join(foreignDir, '.pre-audit-baseline.json'),
      log: () => {},
    });
    assert.equal(explicit.code, 0);
    assert.equal(explicit.deltaScorecard?.totalCompared, 1);
    // The runAudit wrapper keeps its intentional cwd auto-discovery.
    const originalLog = console.log;
    let wrapperOutput = '';
    console.log = (...args) => {
      wrapperOutput += args.join(' ') + '\n';
    };
    try {
      const prevCwd = process.cwd();
      process.chdir(foreignDir);
      try {
        assert.equal(runAudit(['--tokens', tokensDir]), 0);
      } finally {
        process.chdir(prevCwd);
      }
    } finally {
      console.log = originalLog;
    }
    assert.ok(wrapperOutput.includes('.foreign-project'));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('a failed non-dry-run audit invalidates prior same-tree evidence', () => {
  const dir = mkdtempSync(join(tmpdir(), 'audit-invalidate-'));
  try {
    const tokensDir = join(dir, 'tokens');
    runGenerate(['--spec', 'src/shared/assets/tokens.config.example.json', '--out', tokensDir]);
    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all']), 0);
    const stampPath = join(tokensDir, '.token-engine-audit.json');
    const passing = readFileSync(stampPath, 'utf8');

    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all', '--min-ratio', '21']), EXIT.AUDIT);
    assert.equal(existsSync(stampPath), false);

    assert.equal(runAudit(['--tokens', tokensDir, '--theme', 'all']), 0);
    const restored = JSON.parse(readFileSync(stampPath, 'utf8'));
    const original = JSON.parse(passing);
    assert.deepEqual(
      {
        pass: restored.pass,
        treeHash: restored.treeHash,
        minRatio: restored.minRatio,
        minApca: restored.minApca,
        themes: restored.themes,
      },
      {
        pass: original.pass,
        treeHash: original.treeHash,
        minRatio: original.minRatio,
        minApca: original.minApca,
        themes: original.themes,
      },
    );
    const beforeDryRun = readFileSync(stampPath, 'utf8');
    assert.equal(
      runAudit(['--tokens', tokensDir, '--theme', 'all', '--min-ratio', '21', '--dry-run']),
      EXIT.AUDIT,
    );
    assert.equal(readFileSync(stampPath, 'utf8'), beforeDryRun);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
