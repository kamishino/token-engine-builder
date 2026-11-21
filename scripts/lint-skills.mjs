#!/usr/bin/env node
/**
 * Guard SKILL.md frontmatter, portable commands, references and flag parity:
 * - Every src/skills/<skill>/SKILL.md must conform:
 *   - Frontmatter allowlist: name, description, license (MIT), compatibility (>=node-22.12), allowed-tools, disable-model-invocation.
 *   - Any value containing ": " must be quoted.
 *   - All relative links exist on disk.
 *   - agents/openai.yaml exists (skipped for single-file instruction-only skills).
 *   - No README.md in skill directory; child entries ⊆ {scripts, templates, assets, examples, references, agents}.
 * - Plugin.json skills match src/skills directories.
 * - Flags documented in CLI COMMANDS appear in kami-design-tokens documentation.
 * - Tier budgets: frontmatter description <= 300 chars, SKILL.md body <= 1200 words,
 *   shared src/shared/templates/design-workspace/entry.md <= 600 words (checked once).
 * - Every references/*.md opens with a "Read when ..." line; files over 100 lines carry "## Contents".
 * - SKILL.md skeleton: a "## Rules" section, numbered "## <n>. " steps, each with a "**Done when**" line.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMMANDS } from '../src/shared/cli-flags.ts';
import { isMainModule } from '../src/shared/paths.ts';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const FORBIDDEN_LITERALS = [
  'color.brand.500',
  '{color.brand.500}',
  'Respect the tiers in any manual edit',
  '7 fg/bg role pairs',
  'style-spec',
  'Silent Context Triage',
  'Silent Triage',
  'Single-Touch Plan',
];

const ALLOWED_FRONTMATTER_KEYS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'allowed-tools',
  'disable-model-invocation',
]);

const ALLOWED_SKILL_SUBDIRS = new Set([
  'scripts',
  'templates',
  'assets',
  'examples',
  'references',
  'agents',
  'evals',
]);

const WORKSPACE_FIRST_SKILLS = new Set([
  'kami-design-guide',
  'kami-design-site-plan',
  'kami-design-prototype',
  'kami-design-tokens',
  'kami-design-token-setup',
]);
export function runLint({ root = rootDir } = {}) {
  const skillsDir = join(root, 'src', 'skills');
  const failures = [];
  if (existsSync(skillsDir)) {
    for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const skillDir = join(skillsDir, entry.name);
      const skillFile = join(skillDir, 'SKILL.md');
      const readmeFile = join(skillDir, 'README.md');

      if (!existsSync(skillFile)) {
        failures.push(`${entry.name}: missing SKILL.md`);
        continue;
      }

      const fail = (reason) => failures.push(`${entry.name}: ${reason}`);
      const skillContent = readFileSync(skillFile, 'utf8');

      // Check prohibited stale literals across SKILL.md, README.md, and references/**/*.md
      const docFiles = [skillFile, readmeFile];
      const refsDir = join(skillDir, 'references');
      if (existsSync(refsDir)) {
        for (const sub of readdirSync(refsDir, { recursive: true, withFileTypes: true })) {
          if (sub.isFile() && sub.name.endsWith('.md')) {
            const parent = sub.parentPath ?? sub.path;
            docFiles.push(join(parent, sub.name));
          }
        }
      }
      for (const docFile of docFiles) {
        if (!existsSync(docFile)) continue;
        const content = readFileSync(docFile, 'utf8');
        for (const forbidden of FORBIDDEN_LITERALS) {
          if (content.includes(forbidden)) {
            const label =
              docFile === skillFile
                ? 'SKILL.md'
                : docFile === readmeFile
                  ? 'README.md'
                  : relative(skillDir, docFile).replaceAll('\\', '/');
            fail(`${label} contains forbidden stale literal "${forbidden}"`);
          }
        }
      }

      // Orphan references guard: every references/*.md must be linked in SKILL.md
      if (existsSync(refsDir)) {
        for (const sub of readdirSync(refsDir, { recursive: true, withFileTypes: true })) {
          if (sub.isFile() && sub.name.endsWith('.md')) {
            const parent = sub.parentPath ?? sub.path;
            const fullPath = join(parent, sub.name);
            const relPath = relative(skillDir, fullPath).replaceAll('\\', '/');
            if (!skillContent.includes(relPath)) {
              fail(`orphan reference file not linked in SKILL.md: "${relPath}"`);
            }
          }
        }
      }
      // Tier 3: every reference opens with a "Read when ..." line, and files
      // over 100 lines carry a "## Contents" list.
      if (existsSync(refsDir)) {
        for (const sub of readdirSync(refsDir, { recursive: true, withFileTypes: true })) {
          if (sub.isFile() && sub.name.endsWith('.md')) {
            const parent = sub.parentPath ?? sub.path;
            const fullPath = join(parent, sub.name);
            const relPath = relative(skillDir, fullPath).replaceAll('\\', '/');
            const normalized = readFileSync(fullPath, 'utf8').replace(/\r\n?/g, '\n');
            const refLines = (
              normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized
            ).split('\n');
            const h1 = refLines.findIndex((line) => line.startsWith('# '));
            const opener = refLines
              .slice(h1 === -1 ? 0 : h1 + 1)
              .find((line) => line.trim() !== '' && !line.startsWith('#'));
            if (opener === undefined || !opener.startsWith('Read ')) {
              fail(`${relPath}: must open with a "Read when ..." line saying when to load it`);
            }
            if (refLines.length > 100 && !refLines.some((line) => line === '## Contents')) {
              fail(
                `${relPath}: is ${refLines.length} lines; references over 100 lines need a "## Contents" list`,
              );
            }
          }
        }
      }

      // Step citations in references must name an existing SKILL.md step heading.
      const stepTitles = new Map();
      for (const m of skillContent.matchAll(/^#{2,3} (\d+)\. (.+)$/gm)) {
        stepTitles.set(m[1], m[2]);
      }
      if (existsSync(refsDir)) {
        for (const sub of readdirSync(refsDir, { recursive: true, withFileTypes: true })) {
          if (sub.isFile() && sub.name.endsWith('.md')) {
            const parent = sub.parentPath ?? sub.path;
            const fullPath = join(parent, sub.name);
            const relPath = relative(skillDir, fullPath).replaceAll('\\', '/');
            const refContent = readFileSync(fullPath, 'utf8');
            for (const cite of refContent.matchAll(/Step (\d+) \(([^)]+)\)/g)) {
              const actual = stepTitles.get(cite[1]);
              if (actual !== cite[2]) {
                fail(
                  `${relPath}: cites "Step ${cite[1]} (${cite[2]})" but SKILL.md step ${cite[1]} is "${actual ?? 'missing'}"`,
                );
              }
            }
          }
        }
      }

      // Prohibit README.md in skill package and check child entries
      for (const sub of readdirSync(skillDir, { withFileTypes: true })) {
        if (sub.name === 'SKILL.md') continue;
        if (sub.name === 'README.md') {
          fail('README.md in skill directory is forbidden (per-skill READMEs are not packaged)');
          continue;
        }
        if (!sub.isDirectory() || !ALLOWED_SKILL_SUBDIRS.has(sub.name)) {
          fail(`unexpected entry in skill directory: "${sub.name}"`);
        }
      }

      // Single-file skills are instruction-only; skip resource and process-skeleton mandates for them.
      const isSingleFile = readdirSync(skillDir).length === 1;
      if (!isSingleFile) {
        const openaiYaml = join(skillDir, 'agents', 'openai.yaml');
        if (!existsSync(openaiYaml)) {
          fail('agents/openai.yaml is missing');
        }
      }

      if (
        /<([a-z0-9-]+)-root>\/scripts\//.test(skillContent) &&
        !skillContent.includes('Never run a command containing literal')
      ) {
        fail('command uses a <...-root> placeholder without the literal-execution guard');
      }

      // Workspace-first entry: the five ecosystem skills must point at the
      // single shared procedure instead of inventing per-skill path rules.
      if (WORKSPACE_FIRST_SKILLS.has(entry.name)) {
        if (!skillContent.includes('## Workspace first')) {
          fail('missing "## Workspace first" entry section');
        }
        if (!skillContent.includes('templates/design-workspace/entry.md')) {
          fail('Workspace first section must refer to templates/design-workspace/entry.md');
        }
        const sharedEntry = join(
          root,
          'src',
          'shared',
          'templates',
          'design-workspace',
          'entry.md',
        );
        if (!existsSync(sharedEntry)) {
          fail(
            'shared workspace entry procedure is missing: src/shared/templates/design-workspace/entry.md',
          );
        }
      }

      // "Workspace first procedure above/below" must agree with the section's position.
      const workspaceFirstIndex = skillContent.indexOf('## Workspace first');
      const phraseIndexes = (phrase) => {
        const indexes = [];
        let idx = skillContent.indexOf(phrase);
        while (idx !== -1) {
          indexes.push(idx);
          idx = skillContent.indexOf(phrase, idx + 1);
        }
        return indexes;
      };
      for (const idx of phraseIndexes('Workspace first procedure above')) {
        if (workspaceFirstIndex === -1 || idx < workspaceFirstIndex) {
          fail('"Workspace first procedure above" appears before the "## Workspace first" section');
        }
      }
      for (const idx of phraseIndexes('Workspace first procedure below')) {
        if (workspaceFirstIndex === -1 || idx > workspaceFirstIndex) {
          fail('"Workspace first procedure below" appears after the "## Workspace first" section');
        }
      }

      const match = skillContent.match(/^---\n([\s\S]*?)\n---/);
      if (match?.[1] === undefined) {
        fail('missing frontmatter block');
        continue;
      }

      // Skeleton: a "## Rules" section and numbered "## <n>. " steps, each
      // closed by a "**Done when**" line before the next level-2 heading.
      if (!/^## Rules$/m.test(skillContent)) {
        fail('missing "## Rules" section');
      }
      const h2Indexes = [...skillContent.matchAll(/^## /gm)].map((heading) => heading.index);
      const stepHeadings = [...skillContent.matchAll(/^## (\d+)\. (.+)$/gm)];
      if (stepHeadings.length === 0) {
        fail('no numbered "## <n>. " steps');
      }
      for (const step of stepHeadings) {
        const nextH2 = h2Indexes.find((index) => index > step.index);
        const section = skillContent.slice(step.index, nextH2 ?? skillContent.length);
        if (!/^\*\*Done when\*\*/m.test(section)) {
          fail(`step "${step[1]}. ${step[2]}" has no "**Done when**" line`);
        }
      }

      // Tier budgets: 300 characters of description, 1200 words of body.
      const bodyWords = skillContent
        .slice(match.index + match[0].length)
        .replace(/\r\n?/g, '\n')
        .split(/\s+/)
        .filter(Boolean).length;
      if (bodyWords > 1200) {
        fail(
          `SKILL.md body is ${bodyWords} words; the tier-2 budget is 1200 (move conditional content to references/)`,
        );
      }

      const fields = new Map();
      for (const line of match[1].split('\n')) {
        const colon = line.indexOf(':');
        if (colon === -1 || line.startsWith(' ') || line.startsWith('\t')) continue;
        fields.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
      }

      for (const key of fields.keys()) {
        if (!ALLOWED_FRONTMATTER_KEYS.has(key)) {
          fail(
            `frontmatter key "${key}" is not in the allowed keys: ${[...ALLOWED_FRONTMATTER_KEYS].join(', ')}`,
          );
        }
      }

      if (fields.get('name') !== entry.name) fail(`name is ${JSON.stringify(fields.get('name'))}`);
      if (!fields.get('description')) fail('description is missing or empty');
      {
        const unquoted = (fields.get('description') ?? '').replace(/^(["'])([\s\S]*)\1$/, '$2');
        if (unquoted.length > 300) {
          fail(`description is ${unquoted.length} characters; the tier-1 budget is 300`);
        }
      }
      if (!fields.get('license')) {
        fail('license is missing (Agent Skills spec optional field, required here)');
      } else if (fields.get('license') !== 'MIT') {
        fail(`license must be "MIT", got ${JSON.stringify(fields.get('license'))}`);
      }
      if (!fields.get('compatibility')) {
        fail('compatibility is missing (Agent Skills spec optional field, required here)');
      } else {
        const rawComp = fields.get('compatibility');
        if (rawComp !== '">=node-22.12"' && rawComp !== "'>=node-22.12'") {
          fail(`compatibility must be ">=node-22.12", got ${JSON.stringify(rawComp)}`);
        }
      }
      if (!fields.get('allowed-tools')) {
        fail('allowed-tools is missing (Agent Skills spec space-separated string, required here)');
      }
      for (const [key, value] of fields) {
        const quoted =
          value.length >= 2 &&
          ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'")));
        if (value.includes(': ') && !quoted) fail(`${key} contains an unquoted ": "`);
      }

      // Relative links validation (strip code blocks first)
      const contentWithoutCode = skillContent
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`[^`\n]+`/g, '');
      const linkMatches = [...contentWithoutCode.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)];
      for (const [, target] of linkMatches) {
        if (
          target.startsWith('http://') ||
          target.startsWith('https://') ||
          target.startsWith('#')
        ) {
          continue;
        }
        const cleanTarget = target.split('#')[0].split('?')[0];
        const resolvedTarget = resolve(skillDir, cleanTarget);
        if (!existsSync(resolvedTarget)) {
          fail(`relative link target "${target}" does not exist on disk`);
        }
      }
    }
  }

  // The shared workspace entry is one tier-2 document; budget it once per run.
  const sharedEntryPath = join(root, 'src', 'shared', 'templates', 'design-workspace', 'entry.md');
  if (existsSync(sharedEntryPath)) {
    const entryWords = readFileSync(sharedEntryPath, 'utf8')
      .replace(/\r\n?/g, '\n')
      .split(/\s+/)
      .filter(Boolean).length;
    if (entryWords > 600) {
      failures.push(
        `shared entry.md is ${entryWords} words; its budget is 600 (move detail to conventions.md)`,
      );
    }
  }

  // Flag parity: every declared CLI flag must appear in kami-design-tokens SKILL.md or references/engine-and-build.md
  const dtSkillMd = join(skillsDir, 'kami-design-tokens', 'SKILL.md');
  const dtEngineRef = join(skillsDir, 'kami-design-tokens', 'references', 'engine-and-build.md');
  if (existsSync(dtSkillMd)) {
    const combinedDocs = [
      readFileSync(dtSkillMd, 'utf8'),
      existsSync(dtEngineRef) ? readFileSync(dtEngineRef, 'utf8') : '',
    ].join('\n');

    for (const [command, spec] of Object.entries(COMMANDS)) {
      for (const { flag } of spec.flags) {
        if (!new RegExp(`${flag}(?![\\w-])`).test(combinedDocs)) {
          failures.push(
            `kami-design-tokens: missing documentation for CLI flag "${flag}" (command "${command}")`,
          );
        }
      }
    }
  }

  // Reverse flag parity: every flag documented on a token-engine invocation in kami-design-tokens docs must exist in COMMANDS
  const dtSkillDir = join(skillsDir, 'kami-design-tokens');
  if (existsSync(dtSkillDir)) {
    const docPaths = [join(dtSkillDir, 'SKILL.md')];
    const dtRefsDir = join(dtSkillDir, 'references');
    if (existsSync(dtRefsDir)) {
      for (const sub of readdirSync(dtRefsDir, { recursive: true, withFileTypes: true })) {
        if (sub.isFile() && sub.name.endsWith('.md')) {
          const parent = sub.parentPath ?? sub.path;
          docPaths.push(join(parent, sub.name));
        }
      }
    }

    for (const docPath of docPaths) {
      if (!existsSync(docPath)) continue;
      const content = readFileSync(docPath, 'utf8');
      const relDoc = relative(dtSkillDir, docPath).replaceAll('\\', '/');
      const cmdInvocations = content.matchAll(
        /(?:token-engine(?:\.mjs)?)\s+([a-z0-9-]+)([^\n`]+)/g,
      );
      for (const [, cmd, rest] of cmdInvocations) {
        if (!(cmd in COMMANDS)) continue;
        const spec = COMMANDS[cmd];
        const validFlags = new Set(spec.flags.map((f) => f.flag));
        validFlags.add('--help');
        const flagMatches = rest.matchAll(/--[a-z0-9-]+/g);
        for (const [flag] of flagMatches) {
          if (!validFlags.has(flag)) {
            failures.push(
              `kami-design-tokens: invalid flag "${flag}" documented for command "${cmd}" in ${relDoc}`,
            );
          }
        }
      }
    }
  }

  // Check plugin.json manifest version parity and skills set equality
  const pluginJsonPath = join(root, '.claude', 'plugin.json');
  const packageJsonPath = join(root, 'package.json');
  if (existsSync(pluginJsonPath)) {
    const pluginJson = JSON.parse(readFileSync(pluginJsonPath, 'utf8'));
    if (existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
      if (pluginJson.version !== packageJson.version) {
        failures.push(
          `.claude/plugin.json: version "${pluginJson.version}" drifted from package.json version "${packageJson.version}"`,
        );
      }
    }
    if (existsSync(skillsDir)) {
      const pluginSkillNames = (pluginJson.skills ?? []).map((s) => s.name).sort();
      const actualSkillNames = readdirSync(skillsDir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort();
      if (JSON.stringify(pluginSkillNames) !== JSON.stringify(actualSkillNames)) {
        failures.push(
          `.claude/plugin.json skills [${pluginSkillNames.join(', ')}] does not match src/skills [${actualSkillNames.join(', ')}]`,
        );
      }
    }
  }

  return failures;
}

if (isMainModule(import.meta.url, 'lint-skills.mjs')) {
  const failures = runLint();
  if (failures.length > 0) {
    for (const failure of failures) console.error(`[lint:skills] FAIL ${failure}`);
    process.exit(1);
  }
  console.log('[lint:skills] all SKILL.md frontmatter blocks, prose, and flag parity checks parse');
}
