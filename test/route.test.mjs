import assert from 'node:assert/strict';
import console from 'node:console';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runAudit } from '../src/cli/commands/audit.ts';
import { runGenerate } from '../src/cli/commands/generate.ts';
import { runRoute } from '../src/cli/commands/route.ts';
import { EXIT } from '../src/shared/exit-codes.ts';

const exampleSpec = 'src/shared/assets/tokens.config.example.json';

test('runRoute returns 0 and prints missing spec state on empty directory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'route-empty-'));
  try {
    let output = '';
    const originalLog = console.log;
    console.log = (msg) => {
      output += `${msg}\n`;
    };
    try {
      assert.equal(runRoute(['--root', dir]), 0);
    } finally {
      console.log = originalLog;
    }
    assert.match(output, /^next: kami-design-tokens$/m);
    assert.match(
      output,
      /next: extract — node .*token-engine\.mjs extract --root \. --out tokens\.config\.json/,
    );
    assert.doesNotMatch(output, /node \.\/scripts/);
    assert.equal(runRoute(['--root', dir, '--json']), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runRoute detects generated tree and suggests next action', () => {
  const dir = mkdtempSync(join(tmpdir(), 'route-tokens-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'tokens');
    assert.equal(runGenerate(['--spec', specPath, '--out', tokensDir]), 0);

    // Audit stamp is missing -> next action is token-audit
    assert.equal(runRoute(['--root', dir]), 0);

    // Audit passes -> next action is token-build
    assert.equal(runAudit(['--tokens', tokensDir, '--spec', specPath]), 0);
    assert.equal(runRoute(['--root', dir]), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runRoute detects shadow-dom and tailors token-build command with --selector', () => {
  const dir = mkdtempSync(join(tmpdir(), 'route-shadow-'));
  try {
    const specPath = join(dir, 'tokens.config.json');
    writeFileSync(specPath, readFileSync(exampleSpec, 'utf8'), 'utf8');
    const tokensDir = join(dir, 'tokens');
    runGenerate(['--spec', specPath, '--out', tokensDir]);
    runAudit(['--tokens', tokensDir, '--spec', specPath]);

    // Create a Web Component source file using :host
    writeFileSync(join(dir, 'hud.ts'), ':host { display: block; color: #fff; }', 'utf8');

    let output = '';
    const originalLog = console.log;
    console.log = (msg) => {
      output += `${msg}\n`;
    };
    try {
      assert.equal(runRoute(['--root', dir]), 0);
    } finally {
      console.log = originalLog;
    }

    assert.match(output, /context=brownfield runtime=shadow-dom/);
    assert.match(output, /--selector ":host, :root"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('route is read-only: --scaffold is no longer a route flag', () => {
  const dir = mkdtempSync(join(tmpdir(), 'route-scaffold-'));
  try {
    const error = console.error;
    console.error = () => {};
    try {
      assert.equal(runRoute(['--root', dir, '--scaffold']), EXIT.USAGE);
    } finally {
      console.error = error;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
