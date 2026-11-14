#!/usr/bin/env node
/**
 * Builds each skill in its own Vite pass (SKILL_ENTRY) so every
 * staged skill scripts/*.mjs is fully self-contained — no shared chunks.
 * Passes append into a temporary staging directory; selected packages
 * publish atomically to root skills/ only after every pass succeeds.
 *
 * Usage: node scripts/build-all.mjs [skill...] — with names, only those
 * skills build (others are published untouched).
 */
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainModule } from '../src/shared/paths.ts';
import {
  discoverScriptEntries,
  listSkills,
  publishSkillPackages,
  syncSkillPackages,
  writeBuildStamp,
} from './build-engine.mjs';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function planBuildPasses(skillsDir, only = []) {
  const allSkills = listSkills(skillsDir);
  if (allSkills.length === 0) {
    throw new Error(`no skills found under ${skillsDir}`);
  }
  const unknown = only.filter((name) => !allSkills.includes(name));
  if (unknown.length > 0) throw new Error(`unknown skill: ${unknown.join(', ')}`);
  const requested = only.length === 0 ? allSkills : only;
  const scripted = requested.filter((skill) => existsSync(join(skillsDir, skill, 'scripts')));
  const discovered =
    scripted.length === 0 ? [] : discoverScriptEntries(skillsDir, scripted).scriptEntries;
  // The browser color helper is internal (staged templates/components), not
  // a public scripts/*.mjs entry.
  const scriptEntries = discovered.filter(
    (entry) => !(entry.skill === 'prototype-workbench' && entry.script === 'color-tools'),
  );
  const builtSkills = [...new Set(scriptEntries.map((entry) => entry.skill))].sort();
  const staticSkills = allSkills
    .filter((skill) => !existsSync(join(skillsDir, skill, 'scripts')))
    .sort();
  return {
    allSkills,
    requested,
    scriptEntries,
    builtSkills,
    staticSkills,
    wipe: only.length === 0,
  };
}

export function runBuildAll(argv = process.argv.slice(2), { root = rootDir, runVite } = {}) {
  const only = argv.filter((arg) => !arg.startsWith('-'));
  const skillsDir = join(root, 'src', 'skills');
  const outputDir = join(root, 'skills');
  const plan = planBuildPasses(skillsDir, only);
  const selectedPackages = plan.wipe ? plan.allSkills : plan.requested;

  const stageDir = mkdtempSync(join(tmpdir(), 'token-engine-build-'));
  try {
    const runner =
      runVite ??
      ((pass) => {
        execFileSync(
          process.execPath,
          [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'],
          {
            cwd: root,
            stdio: 'inherit',
            env: { ...process.env, ...pass.env },
          },
        );
      });

    plan.scriptEntries.forEach(({ skill, script }) => {
      console.log(`\n[build] ${skill}/${script}`);
      const entryKey = `${skill}/scripts/${script}`;
      const expected = join(stageDir, skill, 'scripts', `${script}.mjs`);
      runner({
        skill,
        script,
        entry: entryKey,
        output: expected,
        env: {
          SKILL_ENTRY: entryKey,
          SKILL_BUILD_DIR: stageDir,
        },
      });
      if (!existsSync(expected)) {
        throw new Error(`missing staged bundle: ${skill}/scripts/${script}.mjs`);
      }
    });

    const shouldBuildCli = selectedPackages.includes('design-tokens');
    if (shouldBuildCli && !plan.scriptEntries.some((e) => e.skill === 'design-tokens')) {
      console.log('\n[build] cli/token-engine');
      const cliOutput = join(stageDir, 'design-tokens', 'scripts', 'token-engine.mjs');
      runner({
        skill: 'design-tokens',
        script: 'token-engine',
        entry: 'design-tokens/scripts/token-engine',
        output: cliOutput,
        env: {
          SKILL_ENTRY: 'design-tokens/scripts/token-engine',
          SKILL_BUILD_DIR: stageDir,
        },
      });
      if (!existsSync(cliOutput)) {
        throw new Error('missing staged bundle: design-tokens/scripts/token-engine.mjs');
      }
      chmodSync(cliOutput, 0o755);
    }

    syncSkillPackages(skillsDir, stageDir, selectedPackages);
    if (selectedPackages.includes('prototype-workbench')) {
      // Internal portable browser helper, built into the staged template.
      const stagedHelper = join(
        stageDir,
        'prototype-workbench',
        'assets',
        'templates',
        'components',
        'color-tools.mjs',
      );
      console.log('\n[build] prototype-workbench/templates/components/color-tools');
      runner({
        skill: 'prototype-workbench',
        script: 'color-tools',
        entry: 'prototype-workbench/assets/templates/components/color-tools',
        output: stagedHelper,
        env: {
          SKILL_ENTRY: 'prototype-workbench/assets/templates/components/color-tools',
          SKILL_BUILD_DIR: stageDir,
        },
      });
      if (!existsSync(stagedHelper)) {
        throw new Error(
          'missing staged bundle: prototype-workbench/templates/components/color-tools.mjs',
        );
      }
      // Browser pair for the staged template, only when the template carries
      // the workbench app sources (tokens + components/main.js).
      const stagedTemplate = join(stageDir, 'prototype-workbench', 'assets', 'templates');
      if (
        existsSync(join(stagedTemplate, 'components', 'main.js')) &&
        existsSync(join(stagedTemplate, 'tokens', 'sandbox', 'primitive.tokens.json'))
      ) {
        console.log('\n[build] prototype-workbench template workbench pair');
        const workbenchEntry = join(
          stageDir,
          'prototype-workbench',
          'scripts',
          'workbench.mjs',
        );
        if (!existsSync(workbenchEntry)) {
          throw new Error('missing staged bundle: prototype-workbench/scripts/workbench.mjs');
        }
        execFileSync(process.execPath, [
          workbenchEntry,
          'build',
          '--root',
          stagedTemplate,
          '--toolchain',
          root,
        ]);
        if (
          !existsSync(join(stagedTemplate, 'build', 'workbench.js')) ||
          !existsSync(join(stagedTemplate, 'build', 'workbench.css'))
        ) {
          throw new Error('missing staged workbench pair: build/workbench.{js,css}');
        }
      }
    }
    publishSkillPackages(stageDir, outputDir, selectedPackages, { prune: plan.wipe });
    mkdirSync(outputDir, { recursive: true });

    const skillsToStamp = plan.wipe ? selectedPackages : selectedPackages;
    for (const skill of skillsToStamp) {
      writeBuildStamp(root, skill);
    }
  } finally {
    rmSync(stageDir, { recursive: true, force: true });
  }

  console.log(
    `\n[build] done: ${plan.scriptEntries.length} script(s) across ${plan.builtSkills.length} skill(s) → skills/`,
  );
  return plan;
}

if (isMainModule(import.meta.url, 'build-all.mjs')) {
  runBuildAll();
}
