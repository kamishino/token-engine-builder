import { createHash } from 'node:crypto';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

export function listSkills(skillsDir) {
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function syncSkillPackages(
  sourceSkillsDir,
  outputDir,
  skillNames = listSkills(sourceSkillsDir),
) {
  if (!existsSync(sourceSkillsDir) || skillNames.length === 0) {
    throw new Error(`no skills found under ${sourceSkillsDir}`);
  }
  for (const skillName of skillNames) {
    const src = join(sourceSkillsDir, skillName);
    if (!existsSync(src)) throw new Error(`missing source skill package: ${skillName}`);
    const dest = join(outputDir, skillName);
    mkdirSync(dest, { recursive: true });
    const skillMd = join(src, 'SKILL.md');
    if (existsSync(skillMd)) cpSync(skillMd, join(dest, 'SKILL.md'));
    for (const dir of ['templates', 'assets', 'examples', 'references', 'agents', 'evals']) {
      const from = join(src, dir);
      if (existsSync(from)) cpSync(from, join(dest, dir), { recursive: true });
    }
    if (skillName === 'prototype-workbench') {
      const exampleRel = 'examples/design-system';
      const requiredExampleFiles = [
        'registry.js',
        'preview.html',
        'tokens.config.json',
        'components/button.js',
        'components/input.js',
        'components/badge.js',
        'components/search-field.js',
        'components/filter-toolbar.js',
        'components/page-header.js',
        'components/item-collection.js',
        'components/workspace-layout.js',
        'pages/foundations.js',
        'pages/library-page.js',
        'pages/item-detail.js',
        'styles/components.css',
        'build/tokens.css',
        'experiments/library-layout.json',
      ];
      const canonicalAssets = ['assets/workbench-shell.html', 'assets/specimen-preview.html'];
      for (const rel of [...canonicalAssets, ...requiredExampleFiles]) {
        const display = rel.startsWith('assets/') ? rel : `${exampleRel}/${rel}`;
        if (!existsSync(join(dest, display))) {
          throw new Error(
            `missing-example-file: prototype-workbench ${display} (required for examples/design-system publish)`,
          );
        }
      }
      // Materialize generated entries verbatim from canonical assets; both
      // keep the authored ./registry.js pointer (entries sit beside registry.js).
      cpSync(
        join(dest, 'assets', 'workbench-shell.html'),
        join(dest, exampleRel, 'index.html'),
      );
      cpSync(
        join(dest, 'assets', 'specimen-preview.html'),
        join(dest, exampleRel, 'specimen.html'),
      );
    }
    const outScripts = join(dest, 'scripts');
    if (existsSync(outScripts)) {
      for (const file of readdirSync(outScripts)) {
        if (file.endsWith('.mjs')) chmodSync(join(outScripts, file), 0o755);
      }
    }
  }
  const sharedTemplates = join(sourceSkillsDir, '..', 'shared', 'templates');
  if (existsSync(sharedTemplates)) {
    for (const skillName of skillNames) {
      const dest = join(outputDir, skillName);
      if (skillName === 'design-tokens') {
        cpSync(sharedTemplates, join(dest, 'templates'), { recursive: true });
      } else if (skillName === 'setup-pre-tokens') {
        mkdirSync(join(dest, 'templates'), { recursive: true });
        cpSync(join(sharedTemplates, 'tokens'), join(dest, 'templates', 'tokens'), {
          recursive: true,
        });
      }
    }
  }
}
export function publishSkillPackages(stagingDir, outputDir, skillNames, { prune = false } = {}) {
  if (!existsSync(stagingDir) || skillNames.length === 0) {
    throw new Error(`no skills found under ${stagingDir}`);
  }
  for (const skillName of skillNames) {
    const src = join(stagingDir, skillName);
    if (!existsSync(src) || !existsSync(join(src, 'SKILL.md'))) {
      throw new Error(`missing staged skill package: ${skillName}`);
    }
  }
  mkdirSync(outputDir, { recursive: true });
  for (const skillName of skillNames) {
    const src = join(stagingDir, skillName);
    const dest = join(outputDir, skillName);
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(dest, { recursive: true });
    cpSync(src, dest, { recursive: true });
    const outScripts = join(dest, 'scripts');
    if (existsSync(outScripts)) {
      for (const file of readdirSync(outScripts)) {
        if (file.endsWith('.mjs')) chmodSync(join(outScripts, file), 0o755);
      }
    }
  }

  if (prune && existsSync(outputDir)) {
    for (const entry of readdirSync(outputDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (!skillNames.includes(entry.name)) {
        rmSync(join(outputDir, entry.name), { recursive: true, force: true });
      }
    }
  }

  const readmePath = join(outputDir, 'README.md');
  const readmeContent = `# skills/

Generated packages from src/skills/ and src/shared/; never hand-edit.

Install:
  npx skills add kamishino/token-engine-builder -g
`;
  writeFileSync(readmePath, readmeContent, 'utf8');
}
/** Auto-discover `src/skills/<skill>/scripts/*.ts` -> `<skill>/scripts/<name>.mjs` mapping. */
export function discoverSkillEntries(skillsDir) {
  const entries = {};
  if (!existsSync(skillsDir)) return entries;
  const { scriptEntries } = discoverScriptEntries(skillsDir);
  for (const { skill, script } of scriptEntries) {
    entries[`${skill}/scripts/${script}`] = join(skillsDir, skill, 'scripts', `${script}.ts`);
  }
  return entries;
}

/**
 * Auto-discover script entries as structured list with optional skill-name filtering.
 */
export function discoverScriptEntries(skillsDir, only = []) {
  const scriptEntries = [];
  if (!existsSync(skillsDir)) return { scriptEntries: [], uniqueSkills: [] };

  for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const sDir = join(skillsDir, entry.name, 'scripts');
    if (existsSync(sDir)) {
      for (const f of readdirSync(sDir)) {
        if (f.endsWith('.ts')) {
          const scriptName = f.replace(/\.ts$/, '');
          if (only.length === 0 || only.includes(entry.name)) {
            scriptEntries.push({ skill: entry.name, script: scriptName });
          }
        }
      }
    }
  }
  const uniqueSkills = [...new Set(scriptEntries.map((e) => e.skill))];
  return { scriptEntries, uniqueSkills };
}

/** Compute aggregate SHA-256 hash over sorted .mjs bundle files in a scripts directory. */
export function computeBundleHash(scriptsDir) {
  if (!existsSync(scriptsDir)) return '';
  const hash = createHash('sha256');
  for (const file of readdirSync(scriptsDir).sort()) {
    if (file.endsWith('.mjs')) hash.update(readFileSync(join(scriptsDir, file)));
  }
  return hash.digest('hex');
}

/** Private freshness-cache directory (never published). */
function stampDir(root) {
  return join(root, 'node_modules', '.cache', 'token-engine-builder');
}

/** Read a skill's cached build stamp. */
export function readBuildStamp(root, skill) {
  try {
    const stampPath = join(stampDir(root), `${skill}.json`);
    const parsed = JSON.parse(readFileSync(stampPath, 'utf8'));
    if (typeof parsed.builtAt !== 'number' || typeof parsed.bundleHash !== 'string') return null;
    return { builtAt: parsed.builtAt, bundleHash: parsed.bundleHash };
  } catch {
    return null;
  }
}

/** Write a skill's cached build stamp after successful publication. */
export function writeBuildStamp(root, skill) {
  const scriptsDir = join(root, 'skills', skill, 'scripts');
  const bundleHash = computeBundleHash(scriptsDir);
  const builtAt = Date.now();
  mkdirSync(stampDir(root), { recursive: true });
  writeFileSync(
    join(stampDir(root), `${skill}.json`),
    `${JSON.stringify({ builtAt, bundleHash })}\n`,
    'utf8',
  );
  return { builtAt, bundleHash };
}

function walkFiles(dir, visit) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(path, visit);
    else visit(path);
  }
}

function newestMtime(dir) {
  if (!existsSync(dir)) return Number.NEGATIVE_INFINITY;
  let newest = lstatSync(dir).mtimeMs;
  walkFiles(dir, (path) => {
    newest = Math.max(newest, lstatSync(path).mtimeMs);
  });
  return newest;
}

const TOOLCHAIN = [
  'scripts/build-engine.mjs',
  'scripts/build-all.mjs',
  'scripts/link-skills.mjs',
  'vite.config.ts',
  'package.json',
];

/** Check if a built skill is stale relative to its sources or bundle bytes. */
export function isSkillStale(skill, { root }) {
  const publishedMd = join(root, 'skills', skill, 'SKILL.md');
  if (!existsSync(publishedMd)) return true;
  const stamp = readBuildStamp(root, skill);
  if (stamp === null) return true;
  const sharedNewest = Math.max(
    newestMtime(join(root, 'src', 'shared')),
    ...TOOLCHAIN.map((rel) => {
      const path = join(root, rel);
      return existsSync(path) ? lstatSync(path).mtimeMs : Number.NEGATIVE_INFINITY;
    }),
  );
  const sources = Math.max(newestMtime(join(root, 'src', 'skills', skill)), sharedNewest);
  const currentBundleHash = computeBundleHash(join(root, 'skills', skill, 'scripts'));
  return sources > stamp.builtAt || currentBundleHash !== stamp.bundleHash;
}
