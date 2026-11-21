#!/usr/bin/env node
/**
 * Standalone smoke-test harness: runs 44 end-to-end scenarios against
 * freshly built skills/ skill copies in an isolated temporary install root.
 */
import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'skills');
const SKILLS = [
  'kami-design-guide',
  'kami-design-site-plan',
  'kami-design-prototype',
  'kami-design-tokens',
  'kami-design-token-setup',
];

if (!existsSync(distDir)) {
  console.error('skills/ directory missing; run npm run build first');
  process.exit(1);
}

const cliEntry = join(distDir, 'kami-design-tokens', 'scripts', 'token-engine.mjs');
if (!existsSync(cliEntry)) {
  console.error(
    'skills/kami-design-tokens/scripts/token-engine.mjs missing; run npm run build first',
  );
  process.exit(1);
}

for (const skill of SKILLS) {
  if (!existsSync(join(distDir, skill))) {
    console.error(`skills/${skill} missing; run npm run build first`);
    process.exit(1);
  }
}

const tempRoot = mkdtempSync(join(tmpdir(), 'token-engine-smoke-'));
const skillsRoot = join(tempRoot, 'skills');
const workRoot = join(tempRoot, 'work');

mkdirSync(skillsRoot, { recursive: true });
mkdirSync(workRoot, { recursive: true });

// 1. Copy each built skill into the temp install root
for (const skill of SKILLS) {
  cpSync(join(distDir, skill), join(skillsRoot, skill), { recursive: true });
}

const dtEngineEntry = join(skillsRoot, 'kami-design-tokens', 'scripts', 'token-engine.mjs');

// 2. Link Playwright packages so copied token-extract can resolve its dynamic import
const tempNodeModules = join(tempRoot, 'node_modules');
mkdirSync(tempNodeModules, { recursive: true });
for (const pkg of ['playwright', 'playwright-core']) {
  const pkgSrc = join(root, 'node_modules', pkg);
  if (existsSync(pkgSrc)) {
    try {
      symlinkSync(
        pkgSrc,
        join(tempNodeModules, pkg),
        process.platform === 'win32' ? 'junction' : 'dir',
      );
    } catch {
      // Junction exists or permission error; continue
    }
  }
}

function toSubcommand(skill, scriptName) {
  if (scriptName === 'generate.mjs') return 'generate';
  if (scriptName === 'audit.mjs') return 'audit';
  if (scriptName === 'build.mjs') return 'build';
  if (scriptName === 'figma.mjs') return 'figma';
  if (scriptName === 'extract.mjs') return 'extract';
  if (scriptName === 'route.mjs') return 'route';
  if (scriptName === 'diagnose.mjs') return 'diagnose';
  return skill;
}

function run(skill, scriptName, args, cwd) {
  const subcmd = toSubcommand(skill, scriptName);
  const res = spawnSync(process.execPath, [cliEntry, subcmd, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1' },
  });
  return {
    code: res.status ?? 1,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
  };
}

function runAsync(skill, scriptName, args, cwd) {
  const subcmd = toSubcommand(skill, scriptName);
  return new Promise((resolveResult) => {
    const child = spawn(process.execPath, [cliEntry, subcmd, ...args], {
      cwd,
      env: { ...process.env, NO_COLOR: '1' },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => {
      stdout += d.toString();
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    child.on('close', (code) => {
      resolveResult({
        code: code ?? 1,
        stdout,
        stderr,
      });
    });
  });
}

function runBundled(subcmd, args, cwd) {
  const res = spawnSync(process.execPath, [dtEngineEntry, subcmd, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1' },
  });
  return {
    code: res.status ?? 1,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
  };
}

function work(id) {
  const dir = join(workRoot, id);
  mkdirSync(dir, { recursive: true });
  return dir;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function expectExit(res, expected, label) {
  if (res.code !== expected) {
    const tail = (res.stderr || res.stdout).slice(-400).trim();
    throw new Error(`${label}: exit ${res.code} (wanted ${expected})\n${tail}`);
  }
}

function expectContains(text, needle, label) {
  if (!text.includes(needle)) {
    throw new Error(`${label}: expected text to include "${needle}"\nactual: ${text.slice(-300)}`);
  }
}

function expectNotContains(text, needle, label) {
  if (text.includes(needle)) {
    throw new Error(
      `${label}: expected text NOT to include "${needle}"\nactual: ${text.slice(-300)}`,
    );
  }
}

function expectClose(actual, expected, tol, label) {
  if (Math.abs(actual - expected) > tol) {
    throw new Error(`${label}: ${actual} not within ${tol} of ${expected}`);
  }
}

function expectFile(path, label) {
  if (!existsSync(path)) {
    throw new Error(`${label}: file missing: ${path}`);
  }
}

let seedDir = null;
let seedOk = false;

const CASES = [
  // --- Packaging & Help ---
  {
    id: 'P1',
    title: 'packaging: all subcommands --help via CLI and bundled kami-design-tokens engine',
    run: async () => {
      const subcommands = [
        'sync',
        'init',
        'audit',
        'build',
        'extract',
        'generate',
        'scaffold',
        'route',
        'diagnose',
        'figma',
      ];
      const dir = work('P1');
      const helpOutputs = {};
      for (const cmd of subcommands) {
        const res = run(cmd, null, ['--help'], dir);
        expectExit(res, 0, `token-engine ${cmd} --help`);
        expectContains(res.stdout, 'Usage:', `${cmd} usage`);
        helpOutputs[cmd] = res.stdout;
      }
      expectContains(helpOutputs['init'], '--spec', 'init --spec');
      expectContains(helpOutputs['scaffold'], 'none', 'scaffold none');
      expectContains(helpOutputs['extract'], '--audit-baseline', 'extract --audit-baseline');

      const resRootRaw = spawnSync(process.execPath, [cliEntry, '--help'], {
        cwd: dir,
        encoding: 'utf8',
      });
      const resRoot = {
        code: resRootRaw.status ?? 1,
        stdout: resRootRaw.stdout || '',
        stderr: resRootRaw.stderr || '',
      };
      expectExit(resRoot, 0, 'token-engine --help');
      expectContains(resRoot.stdout, 'Usage:', 'root usage');
      expectNotContains(
        resRoot.stdout,
        '--audit-baseline',
        'root usage has no global --audit-baseline',
      );

      const resBundled = runBundled('sync', ['--help'], dir);
      expectExit(resBundled, 0, 'bundled engine sync --help');
      expectContains(resBundled.stdout, 'Usage:', 'bundled engine usage');
    },
  },
  {
    id: 'P2',
    title: 'packaging: kami-design-tokens assets, references, and bundled engine',
    run: async () => {
      const sDir = join(skillsRoot, 'kami-design-tokens');
      expectFile(join(sDir, 'SKILL.md'), 'SKILL.md');
      const example = readJson(join(sDir, 'assets/tokens.config.example.json'));
      const primaries = example.palette.filter((p) => p.role === 'primary');
      if (primaries.length !== 1) {
        throw new Error(`expected 1 primary in example spec, found ${primaries.length}`);
      }
      for (const ref of [
        'contrast.md',
        'diagnose-and-report.md',
        'discovery-and-evidence.md',
        'engine-and-build.md',
        'palette.md',
        'token-system.md',
      ]) {
        expectFile(join(sDir, 'references', ref), `references/${ref}`);
      }
      expectFile(join(sDir, 'scripts/token-engine.mjs'), 'scripts/token-engine.mjs');
    },
  },
  {
    id: 'P3',
    title: 'packaging: static directories across surviving skills',
    run: async () => {
      const expectedDirs = {
        'kami-design-tokens': ['assets', 'references', 'templates', 'scripts'],
        'kami-design-token-setup': ['references', 'templates'],
      };

      for (const [skill, dirs] of Object.entries(expectedDirs)) {
        const sDir = join(skillsRoot, skill);
        for (const dir of dirs) {
          const target = join(sDir, dir);
          if (!existsSync(target)) {
            throw new Error(`expected directory missing in copied skill: ${skill}/${dir}`);
          }
        }
      }
    },
  },
  {
    id: 'P4',
    title: 'packaging: canonical 3-tier templates mirrored identically to the two token skills',
    run: async () => {
      const expectedTemplateTokens = [
        'component/alert.tokens.json',
        'component/avatar.tokens.json',
        'component/badge.tokens.json',
        'component/button.tokens.json',
        'component/card.tokens.json',
        'component/dialog.tokens.json',
        'component/input.tokens.json',
        'component/table.tokens.json',
        'component/tooltip.tokens.json',
        'primitive/animation.tokens.json',
        'primitive/color.tokens.json',
        'primitive/grid.tokens.json',
        'primitive/radius.tokens.json',
        'primitive/shadow.tokens.json',
        'primitive/spacing.tokens.json',
        'primitive/typography.tokens.json',
        'primitive/z-index.tokens.json',
        'semantic/color.tokens.json',
        'semantic/radius.tokens.json',
        'semantic/spacing.tokens.json',
        'semantic/typography.tokens.json',
        'themes/dark/semantic/color.tokens.json',
        'themes/high-contrast/semantic/color.tokens.json',
      ];

      for (const skill of ['kami-design-tokens', 'kami-design-token-setup']) {
        const tokensDir = join(skillsRoot, skill, 'templates', 'tokens');
        if (!existsSync(tokensDir)) {
          throw new Error(`expected templates/tokens missing in ${skill}`);
        }
        const entries = readdirSync(tokensDir, { recursive: true })
          .map((p) => p.replace(/\\/g, '/'))
          .filter((p) => p.endsWith('.tokens.json'))
          .sort();
        if (JSON.stringify(entries) !== JSON.stringify(expectedTemplateTokens)) {
          throw new Error(
            `template tokens mismatch in ${skill}:\nactual: ${JSON.stringify(entries)}\nexpected: ${JSON.stringify(expectedTemplateTokens)}`,
          );
        }
      }

      for (const relPath of expectedTemplateTokens) {
        const dtFile = readFileSync(
          join(skillsRoot, 'kami-design-tokens', 'templates', 'tokens', relPath),
          'utf8',
        );
        const setupFile = readFileSync(
          join(skillsRoot, 'kami-design-token-setup', 'templates', 'tokens', relPath),
          'utf8',
        );
        if (dtFile !== setupFile) {
          throw new Error(`template token content diverged between skills: ${relPath}`);
        }
      }

      expectFile(
        join(skillsRoot, 'kami-design-token-setup', 'assets', 'tokens.config.example.json'),
        'setup bootstrap recipe',
      );
      expectFile(
        join(skillsRoot, 'kami-design-token-setup', 'scripts', 'token-engine.mjs'),
        'setup project-local engine',
      );
    },
  },

  // --- Bundled Engine & Pipeline Seed ---
  {
    id: 'S0',
    title: 'bundled engine sync end-to-end via skills/kami-design-tokens',
    run: async () => {
      const dir = work('S0');
      cpSync(join(skillsRoot, 'kami-design-tokens/templates/tokens'), join(dir, 'tokens'), {
        recursive: true,
      });
      const res = runBundled('sync', ['--tokens', 'tokens', '--theme', 'all'], dir);
      expectExit(res, 0, 'bundled engine sync');
      expectFile(join(dir, 'build/tokens.css'), 'bundled sync tokens.css');
      expectFile(join(dir, 'build/theme.css'), 'bundled sync theme.css');
      expectFile(join(dir, 'tokens/.token-engine-audit.json'), 'bundled sync audit stamp');
      if (!existsSync(join(dir, 'build/tokens.css'))) {
        throw new Error('bundled sync missing build/tokens.css');
      }
    },
  },

  // --- Pipeline Seed ---
  {
    id: 'S1',
    title: 'pipeline seed (generate -> audit -> build -> route/diagnose)',
    run: async () => {
      const dir = work('seed');
      cpSync(
        join(skillsRoot, 'kami-design-tokens/assets/tokens.config.example.json'),
        join(dir, 'tokens.config.json'),
      );

      // 1. generate
      const genRes = runBundled(
        'generate',
        ['--spec', 'tokens.config.json', '--out', 'tokens'],
        dir,
      );
      expectExit(genRes, 0, 'seed generate');
      expectFile(join(dir, 'tokens/primitive/color.tokens.json'), 'seed primitive tokens');
      expectFile(
        join(dir, 'tokens/themes/dark/semantic/color.tokens.json'),
        'seed dark overlay',
      );
      expectFile(join(dir, 'tokens/.token-engine-tokens-manifest.json'), 'seed manifest');

      // 2. audit (read-only)
      const auditRes = runBundled('audit', ['--tokens', 'tokens', '--theme', 'all'], dir);
      expectExit(auditRes, 0, 'seed audit');
      expectContains(auditRes.stdout, '[light]', 'seed audit light');
      expectContains(auditRes.stdout, '[dark]', 'seed audit dark');
      expectContains(auditRes.stdout, '[high-contrast]', 'seed audit hc');

      // 3. build
      const buildRes = runBundled(
        'build',
        ['--tokens', 'tokens', '--out', 'build', '--theme', 'all'],
        dir,
      );
      expectExit(buildRes, 0, 'seed build');
      for (const art of [
        'tokens.css',
        'tokens.scss',
        'theme.css',
        'components.md',
        'DESIGN.md',
      ]) {
        expectFile(join(dir, 'build', art), `seed build ${art}`);
      }
      const tokensCss = readFileSync(join(dir, 'build/tokens.css'), 'utf8');
      expectContains(tokensCss, 'oklch(', 'tokens.css oklch');
      expectContains(tokensCss, '[data-theme="dark"]', 'tokens.css dark scope');
      const themeCss = readFileSync(join(dir, 'build/theme.css'), 'utf8');
      expectContains(themeCss, '@theme', 'theme.css @theme');
      const comps = readFileSync(join(dir, 'build/components.md'), 'utf8');
      expectContains(comps, '## button', 'components.md button');
      const design = readFileSync(join(dir, 'build/DESIGN.md'), 'utf8');
      expectContains(design, 'primary:', 'DESIGN.md primary');

      // 4. route
      const routeRes = runBundled('route', ['--root', '.'], dir);
      expectExit(routeRes, 0, 'seed route');
      expectContains(routeRes.stdout, 'next: diagnose', 'seed route next');

      // 5. diagnose
      const diagRes = runBundled('diagnose', ['--root', '.'], dir);
      expectExit(diagRes, 0, 'seed diagnose');
      const diagJson = JSON.parse(diagRes.stdout);
      const errors = diagJson.findings.filter((f) => f.severity === 'error');
      if (errors.length > 0) {
        throw new Error(
          `seed diagnose had unexpected errors: ${errors.map((e) => e.id).join(', ')}`,
        );
      }

      seedDir = dir;
      seedOk = true;
    },
  },
  {
    id: 'S2',
    title: 'sync: project-local engine without any package install',
    run: async () => {
      const dir = work('S2');
      cpSync(join(skillsRoot, 'kami-design-tokens/templates/tokens'), join(dir, 'tokens'), {
        recursive: true,
      });
      if (existsSync(join(dir, 'package.json'))) {
        throw new Error('package.json should not exist in S2 work directory');
      }
      const res = runBundled(
        'sync',
        ['--tokens', 'tokens', '--force', '--out', 'build/engine', '--theme', 'all'],
        dir,
      );
      expectExit(res, 0, 'sync engine-only');
      expectFile(join(dir, 'build/engine/tokens.css'), 'engine tokens.css');
      expectFile(join(dir, 'build/engine/tokens.scss'), 'engine tokens.scss');
      if (existsSync(join(dir, 'build/tokens.css'))) {
        throw new Error('sync should write only its --out destination');
      }
      expectFile(join(dir, 'tokens/.token-engine-audit.json'), 'audit stamp');
    },
  },

  // --- Extract Scenarios ---
  {
    id: 'E1',
    title: 'extract: empty input/',
    run: async () => {
      const dir = work('E1');
      mkdirSync(join(dir, 'input'), { recursive: true });
      const res = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res, 1, 'empty extract');
      expectContains(
        res.stderr,
        'no color signals found — fall back to the kami-design-tokens interview',
        'empty extract stderr',
      );
      if (existsSync(join(dir, 'tokens.config.json'))) {
        throw new Error('tokens.config.json should not exist for empty extraction');
      }
    },
  },
  {
    id: 'E2',
    title: 'extract: css-theme',
    run: async () => {
      const dir = work('E2');
      const input = join(dir, 'input');
      mkdirSync(input, { recursive: true });
      writeFileSync(
        join(input, 'theme.css'),
        `@theme {
  --color-primary: oklch(60% 0.15 250);
  --color-secondary: oklch(60% 0.1275 285);
  --color-accent: oklch(60% 0.1275 215);
}
body { font-family: "Inter", system-ui, sans-serif; border-radius: 8px; }`,
        'utf8',
      );
      const res = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res, 0, 'css-theme extract');
      const spec = readJson(join(dir, 'tokens.config.json'));
      const roles = spec.palette.map((p) => p.role);
      if (JSON.stringify(roles) !== JSON.stringify(['primary', 'secondary', 'accent'])) {
        throw new Error(`expected [primary, secondary, accent], got ${JSON.stringify(roles)}`);
      }
      expectClose(spec.palette[0].anchor.l, 0.6, 0.01, 'primary L');
      expectClose(spec.palette[0].anchor.c, 0.15, 0.01, 'primary C');
      expectClose(spec.palette[0].anchor.h, 250, 1.0, 'primary H');
      expectClose(spec.palette[1].anchor.h, 285, 1.0, 'secondary H');
      expectClose(spec.palette[2].anchor.h, 215, 1.0, 'accent H');
      if (spec.harmony !== undefined) {
        throw new Error(`expected harmony undefined, got ${spec.harmony}`);
      }
      if (spec.typography?.fontFamily !== 'Inter, system-ui, sans-serif') {
        throw new Error(`unexpected font: ${spec.typography?.fontFamily}`);
      }
      if (spec.radius?.md !== 8) {
        throw new Error(`unexpected radius md: ${spec.radius?.md}`);
      }
    },
  },
  {
    id: 'E3',
    title: 'extract: tailwind-v3',
    run: async () => {
      const dir = work('E3');
      const input = join(dir, 'input');
      mkdirSync(input, { recursive: true });
      writeFileSync(
        join(input, 'tailwind.config.js'),
        "module.exports = { theme: { extend: { colors: { primary: { 500: '#2563eb' }, secondary: '#7c3aed' } } } };",
        'utf8',
      );
      const res = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res, 0, 'tailwind-v3 extract');
      const spec = readJson(join(dir, 'tokens.config.json'));
      const roles = spec.palette.map((p) => p.role);
      if (!roles.includes('primary') || !roles.includes('secondary') || !roles.includes('accent')) {
        throw new Error(`expected 3 roles including primary, secondary, accent; got ${roles}`);
      }
      expectClose(spec.palette[0].anchor.h, 262.9, 2.0, 'primary hue');
      expectClose(spec.palette[1].anchor.h, 293.0, 2.0, 'secondary hue');
      if (spec.harmony !== 'analogous') {
        throw new Error(`expected harmony analogous, got ${spec.harmony}`);
      }
    },
  },
  {
    id: 'E4',
    title: 'extract: design.md',
    run: async () => {
      const dir = work('E4');
      const input = join(dir, 'input');
      mkdirSync(input, { recursive: true });
      cpSync(join(root, 'test/fixtures/DESIGN.md'), join(input, 'DESIGN.md'));
      const res = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res, 0, 'design.md extract');
      expectContains(res.stdout, 'frontmatter: colors.primary', 'frontmatter note');
      const spec = readJson(join(dir, 'tokens.config.json'));
      expectClose(spec.palette[0].anchor.h, 46.23, 2.0, 'primary H');
      expectClose(spec.palette[1].anchor.h, 188.4, 2.0, 'secondary H (should be ~188.4 cyan)');
      if (spec.harmony !== 'analogous') {
        throw new Error(`expected harmony analogous, got ${spec.harmony}`);
      }
      if (spec.typography?.fontFamily !== 'Fraunces, Georgia, serif') {
        throw new Error(`unexpected font: ${spec.typography?.fontFamily}`);
      }
      expectClose(spec.typography?.ratio, 1.333, 0.01, 'type ratio');
      if (spec.radius?.md !== 10) {
        throw new Error(`unexpected radius md: ${spec.radius?.md}`);
      }
      if (spec.density !== 'comfortable') {
        throw new Error(`unexpected density: ${spec.density}`);
      }
    },
  },
  {
    id: 'E5',
    title: 'extract: page.html',
    run: async () => {
      const dir = work('E5');
      const input = join(dir, 'input');
      mkdirSync(input, { recursive: true });
      writeFileSync(
        join(input, 'page.html'),
        '<html style="font-family: Fraunces, serif; background:#fdf6ec; color:#b3541e"><body><h1>Hi</h1></body></html>',
        'utf8',
      );
      const res = run(
        'token-extract',
        'extract.mjs',
        ['--html', 'input/page.html', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res, 0, 'html extract');
      const spec = readJson(join(dir, 'tokens.config.json'));
      if (spec.palette.length < 2) {
        throw new Error(`expected at least 2 palette entries, got ${spec.palette.length}`);
      }
      const hasAmber = spec.palette.some((p) => Math.abs(p.anchor.h - 46.23) < 3.0);
      if (!hasAmber) {
        throw new Error('expected an anchor near hue 46.23 in palette');
      }
      if (!spec.typography?.fontFamily?.startsWith('Fraunces')) {
        throw new Error(
          `expected fontFamily starting with Fraunces, got ${spec.typography?.fontFamily}`,
        );
      }
    },
  },
  {
    id: 'E6',
    title: 'extract: URL',
    run: async () => {
      const dir = work('E6');
      const htmlContent =
        '<html style="font-family: Fraunces, serif; background:#fdf6ec; color:#b3541e"><body><h1>Hi</h1></body></html>';
      const server = createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(htmlContent);
      });
      await new Promise((resolveListening) => {
        server.listen(0, '127.0.0.1', () => resolveListening());
      });
      const port = server.address().port;
      const url = `http://127.0.0.1:${port}/`;

      try {
        const res = await runAsync(
          'token-extract',
          'extract.mjs',
          ['--url', url, '--out', 'tokens.config.json'],
          dir,
        );
        expectExit(res, 0, 'url extract');
        expectContains(res.stdout, 'evidence:', 'url evidence stdout');
        expectContains(res.stdout, `http://127.0.0.1:${port}`, 'url source in evidence');
        const spec = readJson(join(dir, 'tokens.config.json'));
        if (spec.palette.length < 2) {
          throw new Error(`expected at least 2 palette entries, got ${spec.palette.length}`);
        }
        if (!spec.typography?.fontFamily?.startsWith('Fraunces')) {
          throw new Error(`expected font Fraunces, got ${spec.typography?.fontFamily}`);
        }
      } finally {
        await new Promise((resolveClosed) => server.close(resolveClosed));
      }
    },
  },
  {
    id: 'E7',
    title: 'extract: overwrite / dry-run',
    run: async () => {
      const dir = work('E7');
      const input = join(dir, 'input');
      mkdirSync(input, { recursive: true });
      writeFileSync(join(input, 'theme.css'), '@theme { --color-primary: #123456; }', 'utf8');

      // 1. First run creates tokens.config.json
      const res1 = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res1, 0, 'extract first');

      // 2. Second run without --force refuses
      const res2 = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json'],
        dir,
      );
      expectExit(res2, 3, 'extract second no force');
      expectContains(res2.stderr, 'output exists:', 'output exists refusal');

      // 3. Dry-run writes nothing
      const resDry = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'dry.json', '--dry-run'],
        dir,
      );
      expectExit(resDry, 0, 'extract dry-run');
      const parsedDry = JSON.parse(resDry.stdout);
      if (!parsedDry.spec) {
        throw new Error('dry-run output missing spec object');
      }
      if (existsSync(join(dir, 'dry.json'))) {
        throw new Error('dry.json should not be written during dry-run');
      }

      // 4. Force overwrites
      const resForce = run(
        'token-extract',
        'extract.mjs',
        ['--root', 'input', '--out', 'tokens.config.json', '--force'],
        dir,
      );
      expectExit(resForce, 0, 'extract force');
    },
  },
  {
    id: 'E8',
    title: 'extract: missing inputs',
    run: async () => {
      const dir = work('E8');
      const resRoot = run('token-extract', 'extract.mjs', ['--root', 'missing-dir'], dir);
      expectExit(resRoot, 2, 'missing root');
      expectContains(resRoot.stderr, 'root not found', 'root not found error');

      const resHtml = run('token-extract', 'extract.mjs', ['--html', 'missing.html'], dir);
      expectExit(resHtml, 2, 'missing html');
      expectContains(resHtml.stderr, 'html file not found', 'html not found error');
    },
  },

  // --- Math Scenarios ---
  {
    id: 'M1',
    title: 'math: compact spec 9-step ramp',
    run: async () => {
      const dir = work('M1');
      cpSync(join(root, 'test/fixtures/tokens.config.compact.json'), join(dir, 'spec.json'));
      const res = run(
        'token-math',
        'generate.mjs',
        ['--spec', 'spec.json', '--out', 'tokens'],
        dir,
      );
      expectExit(res, 0, 'compact generate');
      const prim = readJson(join(dir, 'tokens/primitive/color.tokens.json'));
      // Pick first palette slug ramp under color (e.g. fern)
      const slugKey = Object.keys(prim.color).find(
        (k) => prim.color[k]['50'] || prim.color[k]['100'],
      );
      const stepCount = Object.keys(prim.color[slugKey]).length;
      if (stepCount !== 9) {
        throw new Error(`expected 9 step keys for ramp ${slugKey}, found ${stepCount}`);
      }
    },
  },
  {
    id: 'M2',
    title: 'math: custom theme',
    run: async () => {
      const dir = work('M2');
      const spec = readJson(join(root, 'test/fixtures/tokens.config.compact.json'));
      spec.themes = {
        midnight: { mode: 'dark', surfaceSteps: { canvas: 100 }, actionStep: 50 },
      };
      writeJson(join(dir, 'custom.json'), spec);

      const genRes = runBundled(
        'generate',
        ['--spec', 'custom.json', '--out', 'tokens'],
        dir,
      );
      expectExit(genRes, 0, 'custom theme generate');
      expectFile(
        join(dir, 'tokens/themes/midnight/semantic/color.tokens.json'),
        'midnight overlay',
      );

      const buildRes = runBundled(
        'build',
        [
          '--tokens',
          'tokens',
          '--out',
          'build-midnight',
          '--theme',
          'midnight',
          '--allow-unaudited',
        ],
        dir,
      );
      expectExit(buildRes, 0, 'custom theme build');
      expectFile(join(dir, 'build-midnight/tokens.css'), 'build-midnight/tokens.css');
      expectContains(
        readFileSync(join(dir, 'build-midnight/tokens.css'), 'utf8'),
        'oklch(',
        'midnight CSS values',
      );
    },
  },
  {
    id: 'M3',
    title: 'math: bootstrap guards (fresh destination, dry-run)',
    run: async () => {
      const dir = work('M3');
      cpSync(join(root, 'test/fixtures/tokens.config.compact.json'), join(dir, 'spec.json'));

      // 1. First generate
      const res1 = runBundled('generate', ['--spec', 'spec.json', '--out', 'tokens'], dir);
      expectExit(res1, 0, 'generate 1');

      // 2. Refuses to bootstrap into an existing tree; --force is not a
      // generate flag, so strict parsing rejects it before any refusal
      const resRefuse = runBundled(
        'generate',
        ['--spec', 'spec.json', '--out', 'tokens'],
        dir,
      );
      expectExit(resRefuse, 3, 'generate refuse (no force)');
      expectContains(resRefuse.stderr, 'refusing to bootstrap into non-empty', 'bootstrap refusal');
      const resForce = runBundled(
        'generate',
        ['--spec', 'spec.json', '--out', 'tokens', '--force'],
        dir,
      );
      expectExit(resForce, 2, 'generate refuse --force');

      // 3. Dry-run writes nothing
      const resDry = runBundled(
        'generate',
        ['--spec', 'spec.json', '--out', 'dry', '--dry-run'],
        dir,
      );
      expectExit(resDry, 0, 'generate dry');
      if (existsSync(join(dir, 'dry'))) {
        throw new Error('dry directory should not be created');
      }

      // 4. A later sync never writes token sources
      const before = readFileSync(join(dir, 'tokens/semantic/color.tokens.json'), 'utf8');
      const syncRes = runBundled(
        'sync',
        ['--tokens', 'tokens', '--out', 'build', '--theme', 'all', '--allow-unaudited'],
        dir,
      );
      expectExit(syncRes, 0, 'sync after bootstrap');
      const after = readFileSync(join(dir, 'tokens/semantic/color.tokens.json'), 'utf8');
      if (before !== after) {
        throw new Error('sync rewrote an authored token file');
      }
    },
  },
  {
    id: 'M4',
    title: 'math: bad input (missing & invalid spec)',
    run: async () => {
      const dir = work('M4');
      const resMissing = run(
        'token-math',
        'generate.mjs',
        ['--spec', 'nope.json', '--out', 'tokens'],
        dir,
      );
      expectExit(resMissing, 2, 'missing spec');
      expectContains(resMissing.stderr, 'tokens config not found:', 'missing spec stderr');

      const badSpec = readJson(join(root, 'test/fixtures/tokens.config.compact.json'));
      badSpec.palette.push({
        role: 'primary',
        name: 'red',
        anchor: { l: 0.5, c: 0.1, h: 20, alpha: 1 },
      });
      writeJson(join(dir, 'bad.json'), badSpec);

      const resBad = run(
        'token-math',
        'generate.mjs',
        ['--spec', 'bad.json', '--out', 'tokens'],
        dir,
      );
      expectExit(resBad, 5, 'invalid spec');
      expectContains(
        resBad.stderr,
        'palette must contain exactly one primary color',
        'invalid spec stderr',
      );
    },
  },

  // --- Audit Scenarios ---
  {
    id: 'A1',
    title: 'audit: pass',
    requiresSeed: true,
    run: async () => {
      const dir = work('A1');
      cpSync(seedDir, dir, { recursive: true });
      const res = run(
        'token-audit',
        'audit.mjs',
        ['--tokens', 'tokens', '--spec', 'tokens.config.json'],
        dir,
      );
      expectExit(res, 0, 'audit pass');
      expectContains(res.stdout, 'audit PASS', 'audit pass label');
      expectContains(res.stdout, '[light]', 'audit light header');
      expectContains(res.stdout, '[dark]', 'audit dark header');
      expectContains(res.stdout, '[high-contrast]', 'audit hc header');
      expectFile(join(dir, 'tokens/.token-engine-audit.json'), 'audit stamp');
    },
  },
  {
    id: 'A2',
    title: 'audit: JSON format',
    requiresSeed: true,
    run: async () => {
      const dir = work('A2');
      cpSync(seedDir, dir, { recursive: true });
      const res = run(
        'token-audit',
        'audit.mjs',
        ['--tokens', 'tokens', '--spec', 'tokens.config.json', '--json'],
        dir,
      );
      expectExit(res, 0, 'audit json');
      const json = JSON.parse(res.stdout);
      if (json.pass !== true) throw new Error('expected json.pass === true');
      if (!['absent', 'clean'].includes(json.provenance?.status))
        throw new Error(`expected absent/clean provenance, got ${json.provenance?.status}`);
      const themes = Object.keys(json.themes);
      if (themes.length !== 3) throw new Error(`expected 3 themes, got ${themes.length}`);
      for (const t of themes) {
        if (json.themes[t].pairs.length !== 42) {
          throw new Error(`theme ${t} has ${json.themes[t].pairs.length} pairs, expected 42`);
        }
      }
    },
  },
  {
    id: 'A3',
    title: 'audit: low contrast override',
    run: async () => {
      const dir = work('A3');
      const spec = readJson(
        join(skillsRoot, 'kami-design-tokens/assets/tokens.config.example.json'),
      );
      spec.overrides = {
        light: {
          'semantic.color.text.tertiary': '{color.neutral.200}',
        },
      };
      writeJson(join(dir, 'low.json'), spec);

      run('token-math', 'generate.mjs', ['--spec', 'low.json', '--out', 'tokens'], dir);
      const res = run(
        'token-audit',
        'audit.mjs',
        ['--tokens', 'tokens', '--spec', 'low.json'],
        dir,
      );
      expectExit(res, 4, 'audit low contrast');
      expectContains(res.stdout, 'audit FAIL', 'audit FAIL label');
      expectContains(res.stdout, 'FAIL  1.35:1', 'FAIL pair line');
      expectContains(
        res.stdout,
        'remedy: semantic.color.text.tertiary → {color.neutral.600}',
        'remedy line',
      );
      if (existsSync(join(dir, 'tokens/.token-engine-audit.json'))) {
        throw new Error('audit stamp must not exist on failed audit');
      }
    },
  },
  {
    id: 'A4',
    title: 'audit: theme filter and floor enforcement',
    requiresSeed: true,
    run: async () => {
      const dir = work('A4');
      cpSync(seedDir, dir, { recursive: true });

      // 1. Single theme light
      const resLight = run(
        'token-audit',
        'audit.mjs',
        ['--tokens', 'tokens', '--theme', 'light'],
        dir,
      );
      expectExit(resLight, 0, 'audit light');
      expectContains(resLight.stdout, '[light]', 'audit light header');
      expectNotContains(resLight.stdout, '[dark]', 'no dark header');

      // 2. Explicit min-ratio 7 fails
      const resFloor = run(
        'token-audit',
        'audit.mjs',
        ['--tokens', 'tokens', '--min-ratio', '7'],
        dir,
      );
      expectExit(resFloor, 4, 'audit ratio 7');
      expectContains(resFloor.stdout, 'min WCAG ratio 7:1', 'min ratio 7 header');

      // 3. Spec target minWcagRatio 7 fails
      const spec7 = readJson(join(dir, 'tokens.config.json'));
      spec7.targets = { minWcagRatio: 7 };
      writeJson(join(dir, 'spec7.json'), spec7);

      const resSpecFloor = run(
        'token-audit',
        'audit.mjs',
        ['--tokens', 'tokens', '--spec', 'spec7.json'],
        dir,
      );
      expectExit(resSpecFloor, 4, 'audit spec target 7');
      expectContains(resSpecFloor.stdout, 'min WCAG ratio 7:1', 'spec target 7 header');
    },
  },
  {
    id: 'A5',
    title: 'audit: authored edits are audited afresh, not treated as tampering',
    requiresSeed: true,
    run: async () => {
      const dir = work('A5');
      cpSync(seedDir, dir, { recursive: true });

      const stampPath = join(dir, 'tokens/.token-engine-audit.json');
      const stampBefore = readFileSync(stampPath, 'utf8');
      const borderFile = join(dir, 'tokens/semantic/color.tokens.json');
      const borderData = readJson(borderFile);
      borderData.semantic.color.border.subtle.$value = '{color.neutral.300}';
      writeJson(borderFile, borderData);

      const res = run('token-audit', 'audit.mjs', ['--tokens', 'tokens', '--dry-run'], dir);
      expectExit(res, 0, 'audit after authored edit');
      expectContains(res.stdout, 'audit PASS', 'authored edit passes fresh audit');
      expectNotContains(res.stdout, 'FAIL', 'no failure entries');
      if (readFileSync(stampPath, 'utf8') !== stampBefore) {
        throw new Error('read-only audit must not rewrite the stamp');
      }
    },
  },
  {
    id: 'A6',
    title: 'audit: missing tokens',
    run: async () => {
      const dir = work('A6');
      const res = run('token-audit', 'audit.mjs', ['--tokens', 'missing-tokens'], dir);
      expectExit(res, 2, 'missing tokens');
      expectContains(res.stderr, 'tokens dir not found', 'missing tokens error');
    },
  },
  {
    id: 'A7',
    title: 'audit: shipped canonical seed templates pass standalone',
    run: async () => {
      const dir = work('A7');
      cpSync(join(skillsRoot, 'kami-design-token-setup/templates/tokens'), join(dir, 'tokens'), {
        recursive: true,
      });
      const res = run('token-audit', 'audit.mjs', ['--tokens', 'tokens', '--theme', 'all'], dir);
      expectExit(res, 0, 'seed audit standalone');
      expectContains(res.stdout, 'audit PASS', 'seed audit pass');
      expectContains(res.stdout, '[light]', 'seed audit light');
      expectContains(res.stdout, '[dark]', 'seed audit dark');
      expectContains(res.stdout, '[high-contrast]', 'seed audit high-contrast');
    },
  },

  // --- Build Scenarios ---
  {
    id: 'B1',
    title: 'build: light theme',
    requiresSeed: true,
    run: async () => {
      const dir = work('B1');
      cpSync(seedDir, dir, { recursive: true });

      const res = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build-check',
          '--theme',
          'light',
          '--spec',
          'tokens.config.json',
        ],
        dir,
      );
      expectExit(res, 0, 'build light');
      for (const art of ['tokens.css', 'theme.css', 'components.md', 'DESIGN.md']) {
        expectFile(join(dir, 'build-check', art), `build-check ${art}`);
      }
      const tokensCss = readFileSync(join(dir, 'build-check/tokens.css'), 'utf8');
      expectContains(tokensCss, 'oklch(', 'tokens.css oklch');
      const themeCss = readFileSync(join(dir, 'build-check/theme.css'), 'utf8');
      expectContains(themeCss, '@theme', 'theme.css @theme');
      const comps = readFileSync(join(dir, 'build-check/components.md'), 'utf8');
      expectContains(comps, '## button', 'button in components.md');
      expectContains(comps, '## Composite patterns', 'composite patterns');
      const design = readFileSync(join(dir, 'build-check/DESIGN.md'), 'utf8');
      expectContains(design, 'colors:', 'DESIGN.md colors');
      expectContains(design, 'primary:', 'DESIGN.md primary');
    },
  },
  {
    id: 'B2',
    title: 'build: dark theme',
    requiresSeed: true,
    run: async () => {
      const dir = work('B2');
      cpSync(seedDir, dir, { recursive: true });

      const res = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'build-dark', '--theme', 'dark'],
        dir,
      );
      expectExit(res, 0, 'build dark');
      expectFile(join(dir, 'build-dark/tokens.css'), 'build-dark tokens.css');
      expectContains(res.stdout, 'built (dark)', 'built (dark) stdout');
    },
  },
  {
    id: 'B3',
    title: 'build: profile shadcn',
    requiresSeed: true,
    run: async () => {
      const dir = work('B3');
      cpSync(seedDir, dir, { recursive: true });

      const res = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'profiles', '--profile', 'shadcn'],
        dir,
      );
      expectExit(res, 0, 'build profile');
      expectFile(join(dir, 'profiles/shadcn.css'), 'shadcn.css');
      const css = readFileSync(join(dir, 'profiles/shadcn.css'), 'utf8');
      expectContains(css, ':root', 'shadcn :root');
      expectContains(css, '.dark', 'shadcn .dark');
    },
  },
  {
    id: 'B4',
    title: 'build: prefix ds',
    requiresSeed: true,
    run: async () => {
      const dir = work('B4');
      cpSync(seedDir, dir, { recursive: true });

      const res = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build-prefix',
          '--prefix',
          'ds',
          '--spec',
          'tokens.config.json',
        ],
        dir,
      );
      expectExit(res, 0, 'build prefix');
      const tokensCss = readFileSync(join(dir, 'build-prefix/tokens.css'), 'utf8');
      expectContains(tokensCss, '--ds-color-cerulean-500', 'prefixed variable');
      if (/\n {2}--color-/.test(tokensCss)) {
        throw new Error('found unprefixed --color-* custom property in tokens.css');
      }
    },
  },
  {
    id: 'B5',
    title: 'build: visualizer',
    requiresSeed: true,
    run: async () => {
      const dir = work('B5');
      cpSync(seedDir, dir, { recursive: true });

      const res = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build-vis',
          '--visualizer',
          '--spec',
          'tokens.config.json',
        ],
        dir,
      );
      expectExit(res, 0, 'build visualizer');
      const visPath = join(dir, 'build-vis/visualizer.html');
      expectFile(visPath, 'visualizer.html');
      const html = readFileSync(visPath, 'utf8');
      expectContains(html, '<!DOCTYPE html>', 'doctype html');
      expectContains(html, 'Example Brand — Visualizer (light)', 'visualizer title');
      expectContains(html, '<h2>2. Semantic Colors</h2>', 'semantic colors heading');
      expectContains(html, '<h2>3. Typography</h2>', 'typography heading');
      expectContains(html, '<h2>4. Component Specimens</h2>', 'component specimens heading');
      expectContains(html, 'feedback-danger', 'feedback-danger ramp');
      expectContains(html, 'Font family:', 'font family line');
      expectContains(html, '>Aa</span>', 'typography specimen Aa');
      expectContains(html, 'action.primary', 'action.primary badge');
      expectContains(html, '{color.cerulean.', 'semantic source column');
      expectContains(html, 'regular 400', 'weights sample');
      if (!/#[0-9a-f]{6}\b/i.test(html)) {
        throw new Error('expected visualizer to contain at least one hex color code');
      }
      expectNotContains(html, 'No typography tokens', 'typography tokens should be present');
      expectNotContains(
        html,
        'No semantic color tokens',
        'semantic color tokens should be present',
      );
    },
  },
  {
    id: 'B6',
    title: 'build: audit gate enforcement',
    requiresSeed: true,
    run: async () => {
      const dir = work('B6');
      cpSync(seedDir, dir, { recursive: true });
      rmSync(join(dir, 'tokens/.token-engine-audit.json'), { force: true });

      const resRefuse = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'build-un', '--theme', 'light'],
        dir,
      );
      expectExit(resRefuse, 3, 'refuse unaudited');
      expectContains(
        resRefuse.stderr,
        'refusing to build: no fresh audit pass for this exact tree at floors WCAG 4.5:1 / APCA Lc 60 covering light (stamp: missing)',
        'unaudited refusal message',
      );

      const resAllow = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'build-un', '--theme', 'light', '--allow-unaudited'],
        dir,
      );
      expectExit(resAllow, 0, 'allow unaudited');
      expectContains(
        resAllow.stdout,
        'warning: building without a fresh audit pass',
        'allow unaudited warning',
      );
    },
  },
  {
    id: 'B7',
    title: 'build: overwrite and hand-edit tamper protection',
    requiresSeed: true,
    run: async () => {
      const dir = work('B7');
      cpSync(seedDir, dir, { recursive: true });

      // 1. Overwrite refusal without --force
      const resExists = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build',
          '--theme',
          'light',
          '--spec',
          'tokens.config.json',
        ],
        dir,
      );
      expectExit(resExists, 3, 'build overwrite refuse');
      expectContains(resExists.stderr, 'outputs exist in', 'outputs exist message');

      // 2. Tamper CSS file
      writeFileSync(join(dir, 'build/tokens.css'), '/* hand edit */\n', { flag: 'a' });
      const resTamper = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build',
          '--theme',
          'light',
          '--spec',
          'tokens.config.json',
        ],
        dir,
      );
      expectExit(resTamper, 3, 'build tamper refuse');
      expectContains(
        resTamper.stderr,
        'refusing to overwrite hand-edited CSS',
        'hand-edited refusal message',
      );

      // 3. Force rebuild
      const resForce = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build',
          '--theme',
          'light',
          '--spec',
          'tokens.config.json',
          '--force',
        ],
        dir,
      );
      expectExit(resForce, 0, 'build force');
    },
  },
  {
    id: 'B8',
    title: 'build: generation recipe never overrides authored token values',
    requiresSeed: true,
    run: async () => {
      const dir = work('B8');
      cpSync(seedDir, dir, { recursive: true });

      const otherSpec = readJson(join(dir, 'tokens.config.json'));
      otherSpec.palette[0].anchor.h = 300;
      writeJson(join(dir, 'binding.json'), otherSpec);
      const baseRes = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build-base',
          '--theme',
          'light',
          '--spec',
          'tokens.config.json',
        ],
        dir,
      );
      expectExit(baseRes, 0, 'build with authored recipe');
      const roleName = readJson(join(dir, 'tokens.config.json')).palette[0].name;
      const tokenName = `--color-${roleName}-700`;
      const authored700 = new RegExp(`${tokenName}:\\s*([^;]+);`).exec(
        readFileSync(join(dir, 'build-base/tokens.css'), 'utf8'),
      )?.[1];
      if (!authored700) throw new Error(`seed build missing ${tokenName}`);

      const res = run(
        'token-build',
        'build.mjs',
        [
          '--tokens',
          'tokens',
          '--out',
          'build-other',
          '--theme',
          'light',
          '--spec',
          'binding.json',
        ],
        dir,
      );
      expectExit(res, 0, 'build with unrelated recipe');
      const css = readFileSync(join(dir, 'build-other/tokens.css'), 'utf8');
      const compiled = new RegExp(`${tokenName}:\\s*([^;]+);`).exec(css)?.[1];
      if (!compiled) throw new Error(`missing compiled ${tokenName}`);
      if (compiled !== authored700) {
        throw new Error(`build used the recipe (${compiled}) instead of authored (${authored700})`);
      }
    },
  },
  {
    id: 'B9',
    title: 'build: dry-run and bad flags',
    requiresSeed: true,
    run: async () => {
      const dir = work('B9');
      cpSync(seedDir, dir, { recursive: true });

      const resDry = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'dry-build', '--theme', 'light', '--dry-run'],
        dir,
      );
      expectExit(resDry, 0, 'build dry-run');
      expectContains(resDry.stdout, 'would build (light)', 'dry-run stdout');
      if (existsSync(join(dir, 'dry-build'))) {
        throw new Error('dry-build dir should not be created');
      }

      const resProfile = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'x', '--profile', 'nope'],
        dir,
      );
      expectExit(resProfile, 2, 'unknown profile');
      expectContains(resProfile.stderr, 'unknown profile "nope"', 'unknown profile error');

      const resTheme = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'tokens', '--out', 'x', '--theme', 'nope'],
        dir,
      );
      expectExit(resTheme, 2, 'missing theme');
      expectContains(resTheme.stderr, 'theme not found:', 'missing theme error');

      const resTokens = run(
        'token-build',
        'build.mjs',
        ['--tokens', 'missing-tokens', '--out', 'x'],
        dir,
      );
      expectExit(resTokens, 2, 'missing tokens');
      expectContains(resTokens.stderr, 'tokens dir not found', 'missing tokens error');
    },
  },

  // --- Figma Scenarios ---
  {
    id: 'F1',
    title: 'figma: export + import',
    requiresSeed: true,
    run: async () => {
      const dir = work('F1');
      cpSync(seedDir, dir, { recursive: true });

      const resExport = run(
        'token-build',
        'figma.mjs',
        ['--to-figma', 'tokens', '--out', 'figma.json'],
        dir,
      );
      expectExit(resExport, 0, 'figma export');
      expectContains(resExport.stdout, 'exported', 'exported stdout');
      const figmaData = readJson(join(dir, 'figma.json'));
      if (!figmaData.meta?.variableCollections) {
        throw new Error('figma.json missing meta.variableCollections');
      }
      const varCount = Object.keys(figmaData.meta?.variables || {}).length;
      if (varCount < 300) {
        throw new Error(`expected >300 variables in figma export, found ${varCount}`);
      }

      const resImport = run(
        'token-build',
        'figma.mjs',
        ['--from-figma', 'figma.json', '--out', 'figtokens'],
        dir,
      );
      expectExit(resImport, 0, 'figma import');
      expectFile(
        join(dir, 'figtokens/primitive/figma-imported.tokens.json'),
        'figma-imported.tokens.json',
      );
      expectFile(join(dir, 'figtokens/.token-engine-tokens-manifest.json'), 'figtokens manifest');
    },
  },
  {
    id: 'F2',
    title: 'figma: guards (overwrite refusal and bad flags)',
    requiresSeed: true,
    run: async () => {
      const dir = work('F2');
      cpSync(seedDir, dir, { recursive: true });

      run('token-build', 'figma.mjs', ['--to-figma', 'tokens', '--out', 'figma.json'], dir);
      run('token-build', 'figma.mjs', ['--from-figma', 'figma.json', '--out', 'figtokens'], dir);

      const resAgain = run(
        'token-build',
        'figma.mjs',
        ['--from-figma', 'figma.json', '--out', 'figtokens'],
        dir,
      );
      expectExit(resAgain, 3, 'figma import overwrite refusal');
      expectContains(resAgain.stderr, 'output exists:', 'output exists message');

      const resForce = run(
        'token-build',
        'figma.mjs',
        ['--from-figma', 'figma.json', '--out', 'figtokens', '--force'],
        dir,
      );
      expectExit(resForce, 0, 'figma import force');

      const resNoMode = run('token-build', 'figma.mjs', [], dir);
      expectExit(resNoMode, 2, 'figma no mode');
      expectContains(resNoMode.stderr, 'specify either --to-figma', 'specify mode error');

      const resMissingFile = run('token-build', 'figma.mjs', ['--from-figma', 'missing.json'], dir);
      expectExit(resMissingFile, 2, 'figma missing file');
      expectContains(resMissingFile.stderr, 'figma variables file not found', 'missing file error');

      const resMissingTokens = run('token-build', 'figma.mjs', ['--to-figma', 'missing-dir'], dir);
      expectExit(resMissingTokens, 2, 'figma missing tokens dir');
      expectContains(resMissingTokens.stderr, 'tokens directory not found', 'missing tokens error');
    },
  },

  // --- Route Scenarios ---
  {
    id: 'R1',
    title: 'route: empty directory',
    run: async () => {
      const dir = work('R1');
      const res = run('ask-kami', 'route.mjs', ['--root', '.'], dir);
      expectExit(res, 0, 'route empty');
      expectContains(
        res.stdout,
        'state: spec=missing tokens=missing audit=missing build=missing',
        'empty state',
      );
      const lines = res.stdout.split('\n');
      const extractLine = lines.find((l) => l.startsWith('next: extract — node '));
      if (!extractLine) {
        throw new Error(`missing next: extract command line in output: "${res.stdout}"`);
      }
      expectContains(
        extractLine,
        'token-engine.mjs extract --root . --out tokens.config.json',
        'extract command line',
      );
      expectContains(res.stdout, 'next: kami-design-tokens', 'kami-design-tokens next line');
      // Must not propose generate for kami-design-tokens
      const styleLine = lines.find((l) => l.startsWith('next: kami-design-tokens'));
      if (!styleLine) throw new Error('missing next: kami-design-tokens line');
      if (styleLine.includes('generate') || styleLine.includes(' — ')) {
        throw new Error(`kami-design-tokens line should not have script command: "${styleLine}"`);
      }
    },
  },
  {
    id: 'R2',
    title: 'route: state transitions (spec -> tokens -> audited -> built)',
    requiresSeed: true,
    run: async () => {
      const baseDir = work('R2');

      // 1. spec only
      const dSpec = join(baseDir, 'spec-only');
      mkdirSync(dSpec, { recursive: true });
      cpSync(join(seedDir, 'tokens.config.json'), join(dSpec, 'tokens.config.json'));
      const resSpec = run('ask-kami', 'route.mjs', ['--root', '.'], dSpec);
      expectContains(resSpec.stdout, 'state: spec=valid tokens=missing', 'spec-only state');
      expectContains(resSpec.stdout, 'next: generate', 'spec-only next');

      // 2. tokens unaudited
      const dTok = join(baseDir, 'tokens-un');
      mkdirSync(dTok, { recursive: true });
      cpSync(join(seedDir, 'tokens.config.json'), join(dTok, 'tokens.config.json'));
      run('token-math', 'generate.mjs', ['--spec', 'tokens.config.json', '--out', 'tokens'], dTok);
      const resTok = run('ask-kami', 'route.mjs', ['--root', '.'], dTok);
      expectContains(resTok.stdout, 'tokens=present audit=missing', 'tokens-un state');
      expectContains(resTok.stdout, 'next: audit', 'tokens-un next');

      // 3. audited no build
      const dAud = join(baseDir, 'audited');
      mkdirSync(dAud, { recursive: true });
      cpSync(join(seedDir, 'tokens.config.json'), join(dAud, 'tokens.config.json'));
      cpSync(join(seedDir, 'tokens'), join(dAud, 'tokens'), { recursive: true });
      const resAud = run('ask-kami', 'route.mjs', ['--root', '.'], dAud);
      expectContains(resAud.stdout, 'audit=pass build=missing', 'audited state');
      expectContains(resAud.stdout, 'next: build', 'audited next');

      // 4. built system
      const resBuilt = run('ask-kami', 'route.mjs', ['--root', '.'], seedDir);
      expectContains(resBuilt.stdout, 'build=present', 'built state');
      expectContains(resBuilt.stdout, 'next: diagnose', 'built next');
    },
  },
  {
    id: 'R3',
    title: 'route: JSON summary and invalid spec',
    requiresSeed: true,
    run: async () => {
      const dir = work('R3');
      cpSync(seedDir, dir, { recursive: true });

      const resJson = run('ask-kami', 'route.mjs', ['--root', '.', '--json'], dir);
      expectExit(resJson, 0, 'route json');
      const data = JSON.parse(resJson.stdout);
      if (data.state.spec.status !== 'valid')
        throw new Error(`state.spec: ${data.state.spec.status}`);
      if (data.nextActions[0]?.skill !== 'diagnose') {
        throw new Error(`nextAction: ${data.nextActions[0]?.skill}`);
      }
      if (typeof data.summary?.errors !== 'number' || typeof data.summary?.warnings !== 'number') {
        throw new Error('missing summary numeric fields');
      }

      // Invalid spec
      const badDir = join(dir, 'bad');
      mkdirSync(badDir, { recursive: true });
      const badSpec = readJson(join(dir, 'tokens.config.json'));
      badSpec.palette.push({
        role: 'primary',
        name: 'red',
        anchor: { l: 0.5, c: 0.1, h: 20, alpha: 1 },
      });
      writeJson(join(badDir, 'tokens.config.json'), badSpec);

      const resBad = run('ask-kami', 'route.mjs', ['--root', '.'], badDir);
      expectContains(resBad.stdout, 'spec=invalid', 'invalid spec state');
      const lines = resBad.stdout.split('\n');
      const styleLine = lines.find((l) => l.startsWith('next: kami-design-tokens'));
      if (!styleLine) throw new Error('missing next: kami-design-tokens line on invalid spec');
      if (styleLine.includes('generate') || styleLine.includes(' — ')) {
        throw new Error(`kami-design-tokens line should not have command: "${styleLine}"`);
      }
    },
  },

  // --- Diagnose Scenarios ---
  {
    id: 'D1',
    title: 'diagnose: empty directory',
    run: async () => {
      const dir = work('D1');
      const res = run('improve-design-system', 'diagnose.mjs', ['--root', '.'], dir);
      expectExit(res, 0, 'diagnose empty');
      const json = JSON.parse(res.stdout);
      if (json.state.spec.status !== 'missing') {
        throw new Error(`expected spec missing, got ${json.state.spec.status}`);
      }
      if (!json.findings.some((f) => f.id === 'spec-missing' && f.severity === 'info')) {
        throw new Error('expected spec-missing info finding');
      }
      const skills = json.nextActions.map((a) => a.skill);
      if (!skills.includes('extract') || !skills.includes('kami-design-tokens')) {
        throw new Error(`expected [extract, kami-design-tokens], got ${skills}`);
      }
      const styleAction = json.nextActions.find((a) => a.skill === 'kami-design-tokens');
      if (styleAction.command !== undefined) {
        throw new Error(
          `expected kami-design-tokens command undefined, got "${styleAction.command}"`,
        );
      }
      const extractAction = json.nextActions.find((a) => a.skill === 'extract');
      expectContains(
        extractAction.command,
        'token-engine.mjs extract --root . --out tokens.config.json',
        'extract command',
      );
    },
  },
  {
    id: 'D2',
    title: 'diagnose: healthy built system',
    requiresSeed: true,
    run: async () => {
      const dir = work('D2');
      cpSync(seedDir, dir, { recursive: true });

      const res = run('improve-design-system', 'diagnose.mjs', ['--root', '.'], dir);
      expectExit(res, 0, 'diagnose healthy');
      const json = JSON.parse(res.stdout);
      const errors = json.findings.filter((f) => f.severity === 'error');
      if (errors.length > 0) {
        throw new Error(`unexpected error findings: ${errors.map((e) => e.id).join(', ')}`);
      }
      const specWarn = json.findings.find((f) => f.id === 'spec-warnings');
      if (!specWarn || !specWarn.evidence.some((e) => e.includes('clamped to sRGB'))) {
        throw new Error('expected spec-warnings with clamped to sRGB evidence');
      }
      if (!json.findings.some((f) => f.id === 'profile-coverage')) {
        throw new Error('expected profile-coverage info finding');
      }
      if (!json.findings.some((f) => f.id === 'visualizer-missing')) {
        throw new Error('expected visualizer-missing info finding');
      }
      if (json.nextActions[0]?.skill !== 'diagnose') {
        throw new Error(`expected nextAction diagnose, got ${json.nextActions[0]?.skill}`);
      }
    },
  },
  {
    id: 'D3',
    title: 'diagnose: authored low contrast is reported with a remedy',
    run: async () => {
      const dir = work('D3');
      cpSync(join(skillsRoot, 'kami-design-token-setup/templates/tokens'), join(dir, 'tokens'), {
        recursive: true,
      });
      const lightFile = join(dir, 'tokens/semantic/color.tokens.json');
      const original = readFileSync(lightFile, 'utf8');
      const lightData = JSON.parse(original);
      lightData.semantic.color.text.tertiary.$value = '{color.neutral.200}';
      writeJson(lightFile, lightData);

      const resLow = run('improve-design-system', 'diagnose.mjs', ['--root', '.', '--tokens', 'tokens'], dir);
      expectExit(resLow, 0, 'diagnose low contrast');
      const jsonLow = JSON.parse(resLow.stdout);
      const auditFail = jsonLow.findings.find(
        (f) => f.id.startsWith('audit-fail-') && f.severity === 'error',
      );
      if (!auditFail || !auditFail.evidence.some((e) => e.includes('remedy:'))) {
        throw new Error('expected audit-fail error with remedy evidence');
      }

      // Restoring the authored value clears the failure; no generation is involved.
      writeFileSync(lightFile, original, 'utf8');
      const resFixed = run(
        'improve-design-system',
        'diagnose.mjs',
        ['--root', '.', '--tokens', 'tokens'],
        dir,
      );
      expectExit(resFixed, 0, 'diagnose restored');
      const jsonFixed = JSON.parse(resFixed.stdout);
      if (jsonFixed.findings.some((f) => f.id.startsWith('audit-fail-'))) {
        throw new Error('expected earlier contrast failure to clear');
      }
    },
  },
  {
    id: 'D4',
    title: 'diagnose: missing build and path overrides',
    requiresSeed: true,
    run: async () => {
      const dir = work('D4');
      cpSync(join(seedDir, 'tokens.config.json'), join(dir, 'tokens.config.json'));
      cpSync(join(seedDir, 'tokens'), join(dir, 'tokens'), { recursive: true });

      // Missing build
      const resNoBuild = run('improve-design-system', 'diagnose.mjs', ['--root', '.'], dir);
      expectExit(resNoBuild, 0, 'diagnose missing build');
      const jsonNoBuild = JSON.parse(resNoBuild.stdout);
      if (!jsonNoBuild.findings.some((f) => f.id === 'build-missing' && f.severity === 'warning')) {
        throw new Error('expected build-missing warning finding');
      }
      if (jsonNoBuild.nextActions[0]?.skill !== 'build') {
        throw new Error(`expected nextAction build, got ${jsonNoBuild.nextActions[0]?.skill}`);
      }
      // Overrides
      const customSpec = resolve(join(dir, 'custom-spec.json'));
      const customTokens = resolve(join(dir, 'custom-tokens'));
      const customBuild = resolve(join(dir, 'custom-build'));
      cpSync(join(dir, 'tokens.config.json'), customSpec);
      cpSync(join(dir, 'tokens'), customTokens, { recursive: true });
      mkdirSync(customBuild, { recursive: true });

      const resOverrides = run(
        'improve-design-system',
        'diagnose.mjs',
        ['--root', dir, '--spec', customSpec, '--tokens', customTokens, '--build', customBuild],
        dir,
      );
      expectExit(resOverrides, 0, 'diagnose overrides');
      const jsonOverrides = JSON.parse(resOverrides.stdout);
      if (resolve(jsonOverrides.state.paths.spec) !== customSpec) {
        throw new Error(`spec path: ${jsonOverrides.state.paths.spec} !== ${customSpec}`);
      }
      if (resolve(jsonOverrides.state.paths.tokens) !== customTokens) {
        throw new Error(`tokens path: ${jsonOverrides.state.paths.tokens} !== ${customTokens}`);
      }
      if (resolve(jsonOverrides.state.paths.build) !== customBuild) {
        throw new Error(`build path: ${jsonOverrides.state.paths.build} !== ${customBuild}`);
      }
    },
  },
];

async function main() {
  console.log(`Running smoke harness (${CASES.length} scenarios) against copied dist skills...\n`);
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  const failureDetails = [];

  try {
    for (const testCase of CASES) {
      if (testCase.requiresSeed && !seedOk) {
        skipped++;
        console.log(`SKIP  ${testCase.id}  ${testCase.title}  (seed pipeline failed)`);
        continue;
      }
      try {
        await testCase.run();
        passed++;
        console.log(`PASS  ${testCase.id}  ${testCase.title}`);
      } catch (err) {
        failed++;
        console.log(`FAIL  ${testCase.id}  ${testCase.title}`);
        failureDetails.push({ id: testCase.id, title: testCase.title, error: err.message });
      }
    }
  } finally {
    try {
      rmSync(tempRoot, { recursive: true, force: true });
    } catch {
      // Temp directory cleanup failure on Windows is non-fatal
    }
  }

  console.log(`\n${CASES.length} cases: ${passed} passed, ${failed} failed, ${skipped} skipped`);

  if (failureDetails.length > 0) {
    console.log('\n--- Failure Details ---');
    for (const { id, title, error } of failureDetails) {
      console.log(`\n[${id}] ${title}:`);
      console.log(error);
    }
  }

  process.exitCode = failed > 0 || skipped > 0 ? 1 : 0;
}

main().catch((err) => {
  console.error('Fatal harness error:', err);
  process.exit(1);
});
