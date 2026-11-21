import assert from 'node:assert/strict';
import console from 'node:console';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runDiagnose } from '../src/cli/commands/diagnose.ts';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { renderKamiTemplate } from '../src/shared/ui.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

test('runDiagnose --help returns 0', () => {
  assert.equal(runDiagnose(['--help']), 0);
});

test('runDiagnose on empty directory prints valid JSON with spec-missing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-script-empty-'));
  try {
    let output = '';
    const originalLog = console.log;
    console.log = (msg) => {
      output += msg;
    };
    try {
      assert.equal(runDiagnose(['--root', dir]), 0);
    } finally {
      console.log = originalLog;
    }
    const parsed = JSON.parse(output);
    assert.equal(parsed.state.spec.status, 'missing');
    assert.ok(parsed.findings.some((f) => f.id === 'spec-missing'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runDiagnose on generated tree prints valid JSON with valid spec and present tokens', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diag-script-tree-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    let output = '';
    const originalLog = console.log;
    console.log = (msg) => {
      output += msg;
    };
    try {
      assert.equal(runDiagnose(['--root', dir, '--spec', specPath, '--tokens', tokensDir]), 0);
    } finally {
      console.log = originalLog;
    }
    const parsed = JSON.parse(output);
    assert.equal(parsed.state.spec.status, 'valid');
    assert.equal(parsed.state.tokens.status, 'present');
    assert.ok(Array.isArray(parsed.findings));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnostic report template escapes project facts and needs no network', () => {
  const dir = 'src/shared/templates/diagnostic-report';
  const read = (name) => readFileSync(join(dir, name), 'utf8');
  const evidence = [
    renderKamiTemplate(read('evidence-line.html'), {
      line: 'pair <img onerror=alert(1)> at 2.1:1',
    }),
  ].join('');
  const finding = renderKamiTemplate(
    read('finding.html'),
    {
      title: '<script>alert("x")</script>',
      severity: 'error',
      detail: 'muted & low contrast',
      next: 'edit tokens/semantic/color.tokens.json',
    },
    { evidence },
  );
  const html = renderKamiTemplate(
    read('document.html'),
    {
      project: '<b>Acme</b> & Co',
      timestamp: '2026-11-16T00:00:00Z',
      recommendation: 'Fix <em>one</em> role',
      command: 'node engine audit --tokens tokens',
    },
    {
      vendorCss: '<style>:root{--x:1}</style>',
      sharedCss: '<style>.kami-ui{}</style>',
      statusTable: renderKamiTemplate(
        read('status-table.html'),
        {},
        { rows: renderKamiTemplate(read('status-row.html'), { name: 'Audit', status: 'FAIL' }) },
      ),
      pipeline: renderKamiTemplate(read('pipeline-step.html'), { step: 'Audit', status: 'failed' }),
      findings: finding,
    },
  );
  assert.equal(html.includes('{{'), false);
  assert.equal(html.includes('<script>alert'), false);
  assert.ok(html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
  assert.ok(html.includes('&lt;b&gt;Acme&lt;/b&gt; &amp; Co'));
  assert.ok(html.includes('&lt;img onerror=alert(1)&gt;'));
  assert.ok(html.includes('<style>:root{--x:1}</style>'));
  assert.equal(html.includes('cdn.tailwindcss.com'), false);
  assert.equal(html.includes('mermaid'), false);
});
