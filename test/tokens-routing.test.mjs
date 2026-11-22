import assert from 'node:assert/strict';
import console from 'node:console';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import test from 'node:test';
import { runDiagnose } from '../src/cli/commands/diagnose.ts';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { runRoute } from '../src/cli/commands/route.ts';
import * as engine from '../src/cli/index.ts';
import { renderDiagnosisReport } from '../src/shared/diagnose-report.ts';
import { EXIT } from '../src/shared/exit-codes.ts';
import { routeProject } from '../src/shared/route.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

/** A project whose tokens, recipe and outputs are not at the default locations. */
function makeMonorepo(prefix = 'tokens-routing-') {
  const root = mkdtempSync(join(tmpdir(), prefix));
  const pkg = join(root, 'packages', 'design-tokens');
  mkdirSync(pkg, { recursive: true });
  const spec = join(pkg, 'tokens.config.json');
  writeFileSync(spec, readFileSync(exampleSpec, 'utf8'), 'utf8');
  const tokens = join(pkg, 'tokens');
  assert.equal(quiet(() => runGenerate(['--spec', spec, '--out', tokens])).code, 0);
  return { root, spec, tokens, build: join(pkg, 'dist') };
}

function quiet(run) {
  const out = [];
  const err = [];
  const log = console.log;
  const error = console.error;
  console.log = (line) => out.push(String(line));
  console.error = (line) => err.push(String(line));
  try {
    return { code: run(), stdout: out.join('\n'), stderr: err.join('\n') };
  } finally {
    console.log = log;
    console.error = error;
  }
}

test('route reports a missing tree at the default location and the real one when told where it is', () => {
  const { root, spec, tokens, build } = makeMonorepo();
  try {
    const byDefault = JSON.parse(quiet(() => runRoute(['--root', root, '--json'])).stdout);
    assert.equal(byDefault.state.tokens.status, 'missing');

    const told = quiet(() =>
      runRoute(['--root', root, '--spec', spec, '--tokens', tokens, '--build', build, '--json']),
    );
    assert.equal(told.code, EXIT.OK);
    const state = JSON.parse(told.stdout).state;
    assert.equal(state.tokens.status, 'present');
    assert.ok(state.tokens.themes.length > 0);
    assert.equal(state.spec.status, 'valid');
    assert.equal(state.paths.tokens, tokens);
    assert.equal(state.paths.build, build);
    assert.equal(state.paths.spec, spec);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('routeProject accepts path overrides and route rejects an undeclared flag', () => {
  const { root, tokens } = makeMonorepo();
  try {
    assert.equal(routeProject({ root }).state.tokens.status, 'missing');
    assert.equal(routeProject({ root, paths: { tokens } }).state.tokens.status, 'present');
    assert.equal(quiet(() => runRoute(['--root', root, '--out', tokens])).code, EXIT.USAGE);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('diagnose --report writes a self-contained HTML report and keeps JSON on stdout', () => {
  const { root, spec, tokens, build } = makeMonorepo('tokens-routing-a&b-');
  try {
    const report = join(root, 'review.html');
    const args = ['--root', root, '--spec', spec, '--tokens', tokens, '--build', build];
    const first = quiet(() => runDiagnose([...args, '--report', report]));
    assert.equal(first.code, EXIT.OK);
    assert.equal(JSON.parse(first.stdout).state.tokens.status, 'present');
    assert.ok(first.stderr.includes(report));

    const html = readFileSync(report, 'utf8');
    assert.ok(html.startsWith('<!doctype html>'));
    assert.ok(html.includes('Design System Health Review'));
    assert.equal(html.includes('{{'), false);
    assert.ok(html.includes(basename(root).replace('&', '&amp;')));
    assert.equal(html.includes(`${basename(root)}<`), false, 'the project name is escaped');
    assert.equal(html.includes('<script'), false);
    assert.equal(html.includes('<link'), false);

    const again = quiet(() => runDiagnose([...args, '--report', report]));
    assert.equal(again.code, EXIT.REFUSAL);
    assert.equal(readFileSync(report, 'utf8'), html);
    assert.equal(quiet(() => runDiagnose([...args, '--report', report, '--force'])).code, EXIT.OK);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('diagnose without --report writes no file', () => {
  const { root, spec, tokens } = makeMonorepo();
  try {
    const before = existsSync(join(root, 'review.html'));
    assert.equal(
      quiet(() => runDiagnose(['--root', root, '--spec', spec, '--tokens', tokens])).code,
      0,
    );
    assert.equal(existsSync(join(root, 'review.html')), before);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('renderDiagnosisReport escapes findings and states when there are none', () => {
  const state = routeProject({ root: process.cwd() }).state;
  const withFinding = renderDiagnosisReport(
    {
      state,
      findings: [
        {
          id: 'x',
          severity: 'error',
          title: '<script>alert("x")</script>',
          detail: 'muted & low contrast',
          evidence: ['pair <img onerror=alert(1)> at 2.1:1'],
          next: 'edit tokens/semantic/color.tokens.json',
        },
      ],
      nextActions: [
        {
          skill: 'audit',
          command: 'node engine audit --tokens tokens',
          reason: 'Fix <em>one</em> role',
        },
      ],
    },
    { project: '<b>Acme</b> & Co', timestamp: '2026-11-16T00:00:00Z' },
  );
  assert.equal(withFinding.includes('<script>alert'), false);
  assert.ok(withFinding.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
  assert.ok(withFinding.includes('&lt;b&gt;Acme&lt;/b&gt; &amp; Co'));
  assert.ok(withFinding.includes('&lt;img onerror=alert(1)&gt;'));
  assert.ok(withFinding.includes('Fix &lt;em&gt;one&lt;/em&gt; role'));
  assert.ok(withFinding.includes('node engine audit --tokens tokens'));
  assert.equal(withFinding.includes('{{'), false);

  const clean = renderDiagnosisReport(
    { state, findings: [], nextActions: [] },
    { project: 'Acme', timestamp: '2026-11-16T00:00:00Z' },
  );
  assert.ok(clean.includes('No findings'));
  assert.ok(clean.includes('No action needed'));
});

test('the engine entry exports the harmony and colour-name helpers', () => {
  const anchor = { l: 0.6, c: 0.15, h: 250 };
  const triadic = engine.buildHarmony(anchor, 'triadic');
  assert.equal(triadic.length, 2);
  assert.equal(triadic[0].h, 10);
  assert.equal(triadic[1].h, 130);
  assert.equal(engine.buildHarmony(anchor, 'complementary').length, 1);
  const name = engine.nearestColorName(anchor);
  assert.equal(typeof name, 'string');
  assert.ok(new RegExp('^[a-z0-9]+(-[a-z0-9]+)*$').test(name), name);
});
