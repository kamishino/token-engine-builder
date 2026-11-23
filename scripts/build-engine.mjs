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
import { join, relative } from 'node:path';

/** Pinned Kami UI substrate: version, files and their integrity record. */
const KAMI_UI_VERSION = '1.1.0';
const KAMI_UI_VENDOR_FILES = [
  'basecoat.cdn.min.css',
  'basecoat.min.js',
  'sidebar.min.js',
  'tabs.min.js',
  'LICENSE.md',
];

/**
 * Refuse publication unless every pinned vendor byte matches the checked-in
 * integrity record. Never fetches the network or rewrites upstream files.
 */
export function validateKamiVendor(kamiUiDir) {
  const vendorDir = join(kamiUiDir, 'vendor', `basecoat-${KAMI_UI_VERSION}`);
  const integrityPath = join(vendorDir, 'integrity.json');
  let integrity;
  try {
    integrity = JSON.parse(readFileSync(integrityPath, 'utf8'));
  } catch (error) {
    throw new Error(`shared UI vendor integrity unreadable: ${integrityPath}`, { cause: error });
  }
  if (
    integrity === null ||
    typeof integrity !== 'object' ||
    integrity.version !== KAMI_UI_VERSION
  ) {
    throw new Error(
      `shared UI vendor integrity version must be ${KAMI_UI_VERSION}: ${integrityPath}`,
    );
  }
  const files = integrity.files;
  if (files === null || typeof files !== 'object' || Array.isArray(files)) {
    throw new Error(`shared UI vendor integrity has no file table: ${integrityPath}`);
  }
  const declared = Object.keys(files).sort();
  const expected = [...KAMI_UI_VENDOR_FILES].sort();
  if (declared.length !== expected.length || declared.some((name, i) => name !== expected[i])) {
    throw new Error(
      `shared UI vendor integrity must declare exactly ${KAMI_UI_VENDOR_FILES.join(', ')}: ${integrityPath}`,
    );
  }
  for (const name of KAMI_UI_VENDOR_FILES) {
    const entry = files[name];
    const abs = join(vendorDir, name);
    if (
      entry === null ||
      typeof entry !== 'object' ||
      typeof entry.sha256 !== 'string' ||
      !/^[0-9a-f]{64}$/.test(entry.sha256) ||
      !Number.isInteger(entry.bytes) ||
      entry.bytes < 0
    ) {
      throw new Error(`shared UI vendor integrity entry is malformed: ${abs}`);
    }
    let bytes;
    try {
      bytes = readFileSync(abs);
    } catch (error) {
      throw new Error(`shared UI vendor resource missing: ${abs}`, { cause: error });
    }
    if (bytes.length !== entry.bytes) {
      throw new Error(
        `shared UI vendor resource size mismatch: ${abs} (expected ${entry.bytes}, got ${bytes.length})`,
      );
    }
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (digest !== entry.sha256) {
      throw new Error(`shared UI vendor resource hash mismatch: ${abs}`);
    }
  }
  return { vendorDir, files: [...KAMI_UI_VENDOR_FILES] };
}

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
  // Refuse any UI-consuming selection before creating staged directories, so a
  // corrupt or missing pinned substrate never yields a partial package set.
  const sharedTemplates = join(sourceSkillsDir, '..', 'shared', 'templates');
  const kamiUi = join(sharedTemplates, 'kami-ui');
  const uiConsumers = new Set([
    'kami-design-site-plan',
    'kami-design-prototype',
    'kami-design-token-setup',
    'kami-design-tokens',
    'kami-design-guide',
  ]);
  if (skillNames.some((name) => uiConsumers.has(name))) {
    if (!existsSync(kamiUi)) {
      throw new Error(`missing shared UI resource: ${kamiUi}`);
    }
    validateKamiVendor(kamiUi);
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
    const outScripts = join(dest, 'scripts');
    if (existsSync(outScripts)) {
      for (const file of readdirSync(outScripts)) {
        if (file.endsWith('.mjs')) chmodSync(join(outScripts, file), 0o755);
      }
    }
  }
  if (existsSync(sharedTemplates)) {
    for (const skillName of skillNames) {
      const dest = join(outputDir, skillName);
      if (skillName === 'kami-design-tokens') {
        cpSync(sharedTemplates, join(dest, 'templates'), { recursive: true });
      } else if (skillName === 'kami-design-token-setup') {
        mkdirSync(join(dest, 'templates'), { recursive: true });
        cpSync(join(sharedTemplates, 'tokens'), join(dest, 'templates', 'tokens'), {
          recursive: true,
        });
        // The copied engine can emit the optional visualizer and report.
        for (const name of ['visualizer', 'diagnostic-report', 'configs']) {
          const from = join(sharedTemplates, name);
          if (existsSync(from)) {
            cpSync(from, join(dest, 'templates', name), { recursive: true });
          }
        }
      }
    }
  }
  // The example bootstrap recipe ships once; both token skills carry it.
  const sharedAssets = join(sourceSkillsDir, '..', 'shared', 'assets');
  if (existsSync(sharedAssets)) {
    for (const skillName of ['kami-design-tokens', 'kami-design-token-setup']) {
      if (!skillNames.includes(skillName)) continue;
      const dest = join(outputDir, skillName, 'assets');
      mkdirSync(dest, { recursive: true });
      cpSync(sharedAssets, dest, { recursive: true });
    }
  }
  // Shared Kami presentation ships to the skills with executable UI.
  // kami-design-tokens already receives the full shared templates tree above.
  // Guide receives protocol plus presentation for its explicitly launched
  // read-only workspace view; ordinary routing never starts a server.
  const kamiUiFiles = [
    'components.html',
    'presentation.css',
    'dom.js',
    'CONTRACT.md',
    join('vendor', 'basecoat-1.1.0', 'basecoat.cdn.min.css'),
    join('vendor', 'basecoat-1.1.0', 'basecoat.min.js'),
    join('vendor', 'basecoat-1.1.0', 'sidebar.min.js'),
    join('vendor', 'basecoat-1.1.0', 'tabs.min.js'),
    join('vendor', 'basecoat-1.1.0', 'LICENSE.md'),
    join('vendor', 'basecoat-1.1.0', 'integrity.json'),
  ];
  const uiScaffoldDest = {
    'kami-design-site-plan': join('assets', 'sitemap-review', 'workspace', 'ui'),
    'kami-design-prototype': join('assets', 'scaffold', 'ui'),
  };
  if (existsSync(kamiUi)) {
    for (const skillName of skillNames) {
      if (skillName === 'kami-design-tokens') {
        continue;
      }
      const dest = join(outputDir, skillName, 'templates', 'kami-ui');
      mkdirSync(dest, { recursive: true });
      cpSync(kamiUi, dest, { recursive: true });
      const scaffoldRel = uiScaffoldDest[skillName];
      if (scaffoldRel !== undefined) {
        for (const rel of kamiUiFiles) {
          if (!existsSync(join(dest, ...rel.split('/')))) {
            throw new Error(
              `missing staged shared UI resource: ${skillName}/templates/kami-ui/${rel}`,
            );
          }
        }
        // These copies become part of the consumer's authored source snapshot.
        const stagedUi = join(outputDir, skillName, ...scaffoldRel.split('/'));
        rmSync(stagedUi, { recursive: true, force: true });
        cpSync(join(dest), stagedUi, { recursive: true });
      }
    }
  }
  // One authored copy of the design-workspace protocol ships to every skill.
  // kami-design-tokens already receives the full shared templates tree above.
  const designWorkspace = join(sharedTemplates, 'design-workspace');
  if (existsSync(designWorkspace)) {
    for (const skillName of skillNames) {
      if (skillName === 'kami-design-tokens') continue;
      const dest = join(outputDir, skillName, 'templates', 'design-workspace');
      mkdirSync(dest, { recursive: true });
      cpSync(designWorkspace, dest, { recursive: true });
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

/** Compute aggregate SHA-256 hash over every file in a package directory. */
export function computePackageHash(packageRoot) {
  if (!existsSync(packageRoot)) return '';
  const hash = createHash('sha256');
  const files = [];
  walkFiles(packageRoot, (path) => files.push(path));
  files.sort((a, b) => a.localeCompare(b));
  for (const file of files) {
    hash.update(relative(packageRoot, file));
    hash.update(readFileSync(file));
  }
  return hash.digest('hex');
}

/** Private freshness-cache directory (never published). */
function stampDir(root) {
  return join(root, 'node_modules', '.cache', 'token-engine-builder');
}

/** Read a skill's cached build stamp. */
export function readBuildStamp(root, skill) {
  const stampPath = join(stampDir(root), `${skill}.json`);
  try {
    const parsed = JSON.parse(readFileSync(stampPath, 'utf8'));
    if (typeof parsed.builtAt !== 'number' || typeof parsed.artifactHash !== 'string') return null;
    return { builtAt: parsed.builtAt, artifactHash: parsed.artifactHash };
  } catch {
    return null;
  }
}

/** Write a skill's cached build stamp after successful publication. */
export function writeBuildStamp(root, skill) {
  const packageRoot = join(root, 'skills', skill);
  const artifactHash = computePackageHash(packageRoot);
  const builtAt = Date.now();
  mkdirSync(stampDir(root), { recursive: true });
  writeFileSync(
    join(stampDir(root), `${skill}.json`),
    `${JSON.stringify({ builtAt, artifactHash })}\n`,
    'utf8',
  );
  return { builtAt, artifactHash };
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

/** Filesystem mtime may lead `Date.now()` by one system tick; tolerate it. */
const STAMP_TOLERANCE_MS = 16;

const TOOLCHAIN = [
  'scripts/build-engine.mjs',
  'scripts/build-all.mjs',
  'scripts/link-skills.mjs',
  'vite.config.ts',
  'package.json',
];

/** The skills whose published package embeds the bundled `token-engine` CLI. */
const CLI_BUNDLE_SKILLS = new Set(['kami-design-tokens', 'kami-design-token-setup']);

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
  // Prototype-only runtime sources invalidate the prototype package alone.
  // A missing directory keeps newestMtime's negative-infinity sentinel.
  const workbenchNewest =
    skill === 'kami-design-prototype'
      ? newestMtime(join(root, 'src', 'workbench'))
      : Number.NEGATIVE_INFINITY;
  // The token-engine CLI bundle ships inside the two token skills only.
  const cliNewest = CLI_BUNDLE_SKILLS.has(skill)
    ? newestMtime(join(root, 'src', 'cli'))
    : Number.NEGATIVE_INFINITY;
  const sources = Math.max(
    newestMtime(join(root, 'src', 'skills', skill)),
    sharedNewest,
    workbenchNewest,
    cliNewest,
  );
  const currentArtifactHash = computePackageHash(join(root, 'skills', skill));
  // Windows stamps mtimes from a coarser system tick than `Date.now()`, so a
  // file written just before the stamp can read up to a tick *ahead* of it.
  // A sub-tick tolerance keeps freshly built skills fresh without hiding real
  // edits, which are always far older or newer than this window.
  return sources > stamp.builtAt + STAMP_TOLERANCE_MS || currentArtifactHash !== stamp.artifactHash;
}
