#!/usr/bin/env node
/**
 * Standalone smoke test: simulates an autonomous AI Agent using the
 * flagship `kami-design-tokens` skill in an isolated brownfield monorepo workspace.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const startTime = Date.now();
const sha256 = (data) => createHash('sha256').update(data).digest('hex');

// 1. Locate the canonical bundled token-engine binary (no installed fallback)
const localCli = join(root, 'skills', 'kami-design-tokens', 'scripts', 'token-engine.mjs');
const cliPath = localCli;

if (!existsSync(cliPath)) {
  console.error(`FAIL: token-engine CLI not found at ${cliPath}; run npm run build first`);
  process.exit(1);
}

console.log(`[smoke] using CLI: ${cliPath}`);

// 2. Setup isolated simulated brownfield monorepo
const tempDir = mkdtempSync(join(tmpdir(), 'smoke-design-tokens-'));
const hudDir = join(tempDir, 'packages', 'hud');
mkdirSync(join(hudDir, 'src'), { recursive: true });

writeFileSync(
  join(tempDir, 'package.json'),
  JSON.stringify({ name: 'hordes-automation-sim', private: true, type: 'module' }, null, 2),
  'utf8',
);

writeFileSync(join(tempDir, 'pnpm-lock.yaml'), 'lockfileVersion: 5.4\n', 'utf8');

// Real-world brownfield HUD with Web Component Shadow DOM and known low-contrast colors
writeFileSync(
  join(hudDir, 'src', 'hud-styles.ts'),
  `
  // Bento HUD Web Component with Shadow DOM
  export const hudStyles = \`
    :host {
      display: block;
      background: #10131dcc;
      color: #dae8ea;
      border-radius: 8px;
    }
    .btn-action {
      background-color: #38bdf8;
      color: #ffffff;
    }
    .text-muted {
      color: #5b858e;
    }
    .hud-card {
      background-color: #151b27;
      color: #dae8ea;
      border: 1px solid #1f2937;
    }
  \`;
  `,
  'utf8',
);

writeFileSync(
  join(hudDir, 'src', 'hud.css'),
  `
  :host {
    --hud-bg: #10131d;
    --hud-text: #dae8ea;
  }
  .hud-panel {
    background: #10131d;
    color: #dae8ea;
  }
  .hud-btn {
    background: #38bdf8;
    color: #ffffff;
  }
  .hud-muted {
    color: #5b858e;
  }
  `,
  'utf8',
);

let failures = 0;
let passes = 0;
function assert(cond, msg) {
  if (!cond) {
    failures++;
    console.error(`  FAIL: ${msg}`);
  } else {
    passes++;
    console.log(`  PASS: ${msg}`);
  }
}

try {
  // Phase 1: Context Discovery & Triage
  console.log('\n[Phase 1] Codebase Context Discovery');
  const initOut = execFileSync(
    process.execPath,
    [cliPath, 'init', '--root', tempDir, '--dry-run'],
    { cwd: tempDir, encoding: 'utf8' },
  );
  assert(initOut.includes('maturity=brownfield'), 'detects brownfield styling');
  assert(initOut.includes('runtime=shadow-dom'), 'detects Shadow DOM Web Components');
  assert(initOut.includes('pkg=pnpm'), 'detects pnpm package manager');

  // Phase 2: Palette Architecture & Pre-Audit Baseline
  console.log('\n[Phase 2] Palette Extraction & Pre-Audit Baseline');
  execFileSync(
    process.execPath,
    [
      cliPath,
      'extract',
      '--root',
      tempDir,
      '--out',
      join(tempDir, 'tokens.config.json'),
      '--audit-baseline',
      '--force',
    ],
    { cwd: tempDir, encoding: 'utf8' },
  );
  assert(existsSync(join(tempDir, 'tokens.config.json')), 'emits candidate tokens.config.json');
  assert(existsSync(join(tempDir, '.pre-audit-baseline.json')), 'emits .pre-audit-baseline.json');
  assert(existsSync(join(tempDir, 'pre-audit-baseline.md')), 'emits pre-audit-baseline.md');

  const baseline = JSON.parse(readFileSync(join(tempDir, '.pre-audit-baseline.json'), 'utf8'));
  assert(baseline.pairs.length >= 2, `evaluated ${baseline.pairs.length} baseline pairs`);
  assert(
    baseline.summary.failWcag >= 1,
    `uncovered ${baseline.summary.failWcag} production contrast failure(s)`,
  );

  // Phase 3: Deterministic Sync (Single-Pass Execution)
  console.log('\n[Phase 3] Deterministic Sync Pipeline (1 Command)');
  // Bootstrap the proposal explicitly; sync never generates token sources.
  execFileSync(
    process.execPath,
    [
      cliPath,
      'generate',
      '--spec',
      join(tempDir, 'tokens.config.json'),
      '--out',
      join(tempDir, 'tokens'),
    ],
    { cwd: tempDir, encoding: 'utf8' },
  );
  const syncOut = execFileSync(
    process.execPath,
    [
      cliPath,
      'sync',
      '--spec',
      join(tempDir, 'tokens.config.json'),
      '--tokens',
      join(tempDir, 'tokens'),
      '--out',
      join(tempDir, 'packages', 'tokens'),
      '--theme',
      'all',
      '--selector',
      ':host, :root',
      '--package',
      '@tokens',
      '--force',
    ],
    { cwd: tempDir, encoding: 'utf8' },
  );
  assert(syncOut.includes('pipeline complete'), 'sync completes with exit code 0');
  assert(syncOut.includes('DUAL-AUDIT DELTA SCORECARD'), 'prints Before-vs-After delta scorecard');
  assert(syncOut.includes('Fixed by Token Math'), 'demonstrates production contrast fix');

  // Phase 4: Output Assertion & Verification
  console.log('\n[Phase 4] Output Verification');
  const tokensOutDir = join(tempDir, 'packages', 'tokens');
  assert(
    existsSync(join(tempDir, 'tokens', '.token-engine-audit.json')),
    'cryptographic audit stamp written',
  );
  assert(existsSync(join(tokensOutDir, 'tokens.css')), 'emitted tokens.css');
  assert(existsSync(join(tokensOutDir, 'tokens.js')), 'emitted tokens.js');
  assert(existsSync(join(tokensOutDir, 'tokens.d.ts')), 'emitted tokens.d.ts');
  assert(existsSync(join(tokensOutDir, 'theme.css')), 'emitted theme.css');
  assert(existsSync(join(tokensOutDir, 'package.json')), 'emitted package.json');

  const tokensCss = readFileSync(join(tokensOutDir, 'tokens.css'), 'utf8');
  assert(tokensCss.includes(':host, :root {'), 'tokens.css scopes to :host, :root');
  assert(
    tokensCss.includes('@media (prefers-color-scheme: dark)'),
    'tokens.css includes dark mode media query',
  );
  assert(
    tokensCss.includes(':host([data-theme="dark"])'),
    'tokens.css includes dark mode host attribute selector',
  );

  const tokensJs = readFileSync(join(tokensOutDir, 'tokens.js'), 'utf8');
  assert(
    tokensJs.includes('export const themes ='),
    'tokens.js exports multi-theme dictionary object',
  );

  const tokensDts = readFileSync(join(tokensOutDir, 'tokens.d.ts'), 'utf8');
  assert(
    tokensDts.includes('export declare const themes:'),
    'tokens.d.ts strongly types themes dictionary',
  );

  const pkgJson = JSON.parse(readFileSync(join(tokensOutDir, 'package.json'), 'utf8'));
  assert(pkgJson.name === '@tokens', 'package.json has name @tokens');
  assert(pkgJson.exports['./css'] === './tokens.css', 'package.json maps ./css export');

  // Phase 5: kami-design-token-setup project-local engine lane
  console.log('\n[Phase 5] Project-local engine & standalone token skill');
  const setupTempDir = mkdtempSync(join(tmpdir(), 'smoke-setup-seam-'));
  const standaloneSkillDir = mkdtempSync(join(tmpdir(), 'smoke-dt-standalone-'));
  try {
    // 1. Copy skills/kami-design-tokens standalone (no sibling skills)
    const distDt = join(root, 'skills', 'kami-design-tokens');
    cpSync(distDt, standaloneSkillDir, { recursive: true });
    assert(
      existsSync(join(standaloneSkillDir, 'scripts', 'token-engine.mjs')),
      'standalone skill contains scripts/token-engine.mjs',
    );
    assert(
      existsSync(join(standaloneSkillDir, 'templates', 'tokens')),
      'standalone skill contains templates/tokens',
    );
    assert(
      existsSync(join(standaloneSkillDir, 'assets', 'tokens.config.example.json')),
      'standalone skill contains the bootstrap recipe asset',
    );

    // 2. Install the setup package's engine/resources like a consumer project
    const setupDist = join(root, 'skills', 'kami-design-token-setup');
    const engineDir = join(setupTempDir, '.kami-design', 'tools', 'token-engine');
    cpSync(join(setupDist, 'scripts'), join(engineDir, 'scripts'), { recursive: true });
    for (const name of ['tokens', 'visualizer', 'diagnostic-report', 'kami-ui']) {
      cpSync(join(setupDist, 'templates', name), join(engineDir, 'templates', name), {
        recursive: true,
      });
    }
    cpSync(join(setupDist, 'assets'), join(engineDir, 'assets'), { recursive: true });
    const projectCli = join(engineDir, 'scripts', 'token-engine.mjs');
    assert(existsSync(projectCli), 'project-local engine script exists');

    writeFileSync(
      join(setupTempDir, 'package.json'),
      JSON.stringify(
        {
          name: 'setup-seeded-consumer',
          private: true,
          type: 'module',
          scripts: {
            'tokens:build':
              'node .kami-design/tools/token-engine/scripts/token-engine.mjs sync --root . --tokens tokens --out build --theme all --force',
          },
        },
        null,
        2,
      ),
      'utf8',
    );
    cpSync(join(engineDir, 'templates', 'tokens'), join(setupTempDir, 'tokens'), {
      recursive: true,
    });

    // 3. Canonical seeds pass a read-only audit and write no stamp
    const seedAuditRes = spawnSync(
      process.execPath,
      [projectCli, 'audit', '--tokens', 'tokens', '--theme', 'all', '--dry-run'],
      { cwd: setupTempDir, encoding: 'utf8' },
    );
    assert(
      seedAuditRes.status === 0 && seedAuditRes.stdout.includes('audit PASS'),
      'canonical seed tree passes a read-only audit before any build',
    );
    assert(
      !existsSync(join(setupTempDir, 'tokens/.token-engine-audit.json')),
      'read-only audit writes no stamp',
    );

    // 4. Reviewed authored edit, then project-local build; sources stay untouched
    const colorPath = join(setupTempDir, 'tokens', 'semantic', 'color.tokens.json');
    const colorJson = JSON.parse(readFileSync(colorPath, 'utf8'));
    colorJson.semantic.color.action.primary.$value = '{color.primary.700}';
    writeFileSync(colorPath, JSON.stringify(colorJson, null, 2), 'utf8');
    const authoredHash = sha256(readFileSync(colorPath));

    execFileSync(
      process.execPath,
      [
        '.kami-design/tools/token-engine/scripts/token-engine.mjs',
        'sync',
        '--root',
        '.',
        '--tokens',
        'tokens',
        '--out',
        'build',
        '--theme',
        'all',
        '--force',
      ],
      { cwd: setupTempDir, stdio: 'pipe' },
    );

    assert(
      existsSync(join(setupTempDir, 'tokens/.token-engine-audit.json')),
      'sync writes audit stamp',
    );
    const stamp = JSON.parse(
      readFileSync(join(setupTempDir, 'tokens/.token-engine-audit.json'), 'utf8'),
    );
    assert(
      Array.isArray(stamp.themes) && stamp.themes.length >= 2,
      'audit stamp records theme coverage',
    );
    for (const rel of [
      'tokens.css',
      'tokens.scss',
      'tokens.js',
      'tokens.d.ts',
      'theme.css',
      'components.md',
      'DESIGN.md',
    ]) {
      assert(existsSync(join(setupTempDir, 'build', rel)), `engine writes build/${rel}`);
    }
    const builtCss = readFileSync(join(setupTempDir, 'build/tokens.css'), 'utf8');
    const primitiveAction = /--color-primary-700:\s*([^;]+);/.exec(builtCss)?.[1];
    const semanticAction = /--semantic-color-action-primary:\s*([^;]+);/.exec(builtCss)?.[1];
    assert(
      primitiveAction !== undefined &&
        semanticAction !== undefined &&
        primitiveAction === semanticAction,
      'reviewed authored alias resolves in compiled CSS',
    );
    assert(
      builtCss.includes('[data-theme="dark"]') && builtCss.includes('prefers-color-scheme'),
      'compiled CSS carries scoped appearance overrides',
    );
    assert(
      readFileSync(colorPath, 'utf8').includes('{color.primary.700}') &&
        sha256(readFileSync(colorPath)) === authoredHash,
      'compilation leaves authored token sources unchanged',
    );
    const scss = readFileSync(join(setupTempDir, 'build/tokens.scss'), 'utf8');
    assert(
      scss.includes('$semantic-color-action-primary: var(--semantic-color-action-primary);'),
      'Sass bridge forwards semantic variables',
    );
    assert(/\$spacing-4: 16px;/.test(scss), 'Sass bridge keeps authored px units');

    // 5. A second build with --force is repeatable
    execFileSync(
      process.execPath,
      [
        projectCli,
        'sync',
        '--root',
        '.',
        '--tokens',
        'tokens',
        '--out',
        'build',
        '--theme',
        'all',
        '--force',
      ],
      {
        cwd: setupTempDir,
        stdio: 'pipe',
      },
    );

    // Phase 6: Visual Proof through the project-local engine, from outside
    // the builder and without access to sibling skill packages.
    console.log('\n[Phase 6] Project-local Engine Visual Proof');
    execFileSync(
      process.execPath,
      [
        projectCli,
        'build',
        '--tokens',
        'tokens',
        '--out',
        'build/engine',
        '--theme',
        'all',
        '--visualizer',
        '--force',
      ],
      { cwd: setupTempDir, stdio: 'pipe' },
    );
    const visPath = join(setupTempDir, 'build/engine/visualizer.html');
    assert(existsSync(visPath), 'visualizer.html generated by the project-local engine build');
    const visHtml = readFileSync(visPath, 'utf8');
    assert(visHtml.includes('action.primary'), 'visualizer renders the authored action role');
    assert(
      visHtml.includes('primary') && visHtml.includes('feedback-danger'),
      'visualizer renders authored ramp groups',
    );
    assert(/#[0-9a-f]{6}\b/i.test(visHtml), 'visualizer chips display hex color codes');
    assert(/<label[^>]+for="[^"]+"/.test(visHtml), 'visualizer specimen uses a labeled control');
    assert(!visHtml.includes('cdn.tailwindcss.com'), 'visualizer needs no CDN');
  } finally {
    rmSync(setupTempDir, { recursive: true, force: true });
    rmSync(standaloneSkillDir, { recursive: true, force: true });
  }

  const elapsed = Date.now() - startTime;
  console.log(`\n================================================================`);
  if (failures === 0) {
    console.log(`[smoke] SUCCESS: All ${passes} checks passed in ${elapsed}ms!`);
  } else {
    console.error(`[smoke] FAILED: ${failures} check(s) failed`);
    process.exit(1);
  }
  console.log(`================================================================`);
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
