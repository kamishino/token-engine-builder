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
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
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
  // The browser color helper is internal (staged scaffold/components), not
  // a public scripts/*.mjs entry.
  const scriptEntries = discovered.filter(
    (entry) => !(entry.skill === 'kami-design-prototype' && entry.script === 'color-tools'),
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

    const shouldBuildCli =
      selectedPackages.includes('kami-design-tokens') ||
      selectedPackages.includes('kami-design-token-setup');
    if (shouldBuildCli && !plan.scriptEntries.some((e) => e.skill === 'kami-design-tokens')) {
      console.log('\n[build] cli/token-engine');
      const cliOutput = join(stageDir, 'kami-design-tokens', 'scripts', 'token-engine.mjs');
      runner({
        skill: 'kami-design-tokens',
        script: 'token-engine',
        entry: 'kami-design-tokens/scripts/token-engine',
        output: cliOutput,
        env: {
          SKILL_ENTRY: 'kami-design-tokens/scripts/token-engine',
          SKILL_BUILD_DIR: stageDir,
        },
      });
      if (!existsSync(cliOutput)) {
        throw new Error('missing staged bundle: kami-design-tokens/scripts/token-engine.mjs');
      }
      chmodSync(cliOutput, 0o755);
      if (selectedPackages.includes('kami-design-token-setup')) {
        const setupScripts = join(stageDir, 'kami-design-token-setup', 'scripts');
        mkdirSync(setupScripts, { recursive: true });
        cpSync(cliOutput, join(setupScripts, 'token-engine.mjs'));
        chmodSync(join(setupScripts, 'token-engine.mjs'), 0o755);
      }
    }

    syncSkillPackages(skillsDir, stageDir, selectedPackages);

    // Both token skills ship the same engine and bootstrap resources; a partial
    // package would be unusable, so fail before publication.
    for (const skill of ['kami-design-tokens', 'kami-design-token-setup']) {
      if (!selectedPackages.includes(skill)) continue;
      const staged = join(stageDir, skill);
      const engineResources = [
        'scripts/token-engine.mjs',
        'assets/tokens.config.example.json',
        'templates/tokens',
      ];
      if (skill === 'kami-design-token-setup') {
        // The copied engine can emit the visualizer and diagnostic report from
        // these packaged templates; a project-local install must carry them.
        engineResources.push('templates/visualizer', 'templates/diagnostic-report');
      }
      // `scaffold` and `install` read these from the package they run in.
      engineResources.push('templates/configs', 'templates/kami-ui');
      for (const rel of engineResources) {
        if (!existsSync(join(staged, ...rel.split('/')))) {
          throw new Error(`missing staged engine resource: ${skill}/${rel}`);
        }
      }
    }
    if (selectedPackages.includes('kami-design-prototype')) {
      const stagedSkill = join(stageDir, 'kami-design-prototype');
      // Internal portable browser helper, built into the staged scaffold.
      const stagedHelper = join(stagedSkill, 'assets', 'scaffold', 'components', 'color-tools.mjs');
      console.log('\n[build] kami-design-prototype/scaffold/components/color-tools');
      runner({
        skill: 'kami-design-prototype',
        script: 'color-tools',
        entry: 'kami-design-prototype/assets/scaffold/components/color-tools',
        output: stagedHelper,
        env: {
          SKILL_ENTRY: 'kami-design-prototype/assets/scaffold/components/color-tools',
          SKILL_BUILD_DIR: stageDir,
        },
      });
      if (!existsSync(stagedHelper)) {
        throw new Error(
          'missing staged bundle: kami-design-prototype/scaffold/components/color-tools.mjs',
        );
      }
      // Required scaffold sources: failure stops publication (no skip).
      const stagedScaffold = join(stagedSkill, 'assets', 'scaffold');
      const requiredScaffold = [
        'index.html',
        'preview.html',
        'tsconfig.json',
        'components/main.js',
        'components/website.js',
        'components/color-tools.mjs',
        'styles/main.css',
        'styles/ui-bindings.css',
        'project/index.ts',
        'project/env.d.ts',
        'project/styles.css',
        'project/pages/foundation.html',
        'ui/components.html',
        'ui/presentation.css',
        'ui/dom.js',
        'ui/CONTRACT.md',
        'ui/vendor/basecoat-1.1.0/basecoat.cdn.min.css',
        'ui/vendor/basecoat-1.1.0/basecoat.min.js',
        'ui/vendor/basecoat-1.1.0/sidebar.min.js',
        'ui/vendor/basecoat-1.1.0/tabs.min.js',
        'ui/vendor/basecoat-1.1.0/LICENSE.md',
        'ui/vendor/basecoat-1.1.0/integrity.json',
        'tokens/sandbox/primitive.tokens.json',
        'tokens/sandbox/semantic.tokens.json',
        'tokens/sandbox/component.tokens.json',
        'tokens/shell/primitive.tokens.json',
        'tokens/shell/semantic.tokens.json',
        'tokens/shell/component.tokens.json',
        'tokens/sandbox/overrides/mobile.tokens.json',
        'tokens/shell/overrides/mobile.tokens.json',
      ];
      for (const rel of requiredScaffold) {
        if (!existsSync(join(stagedScaffold, ...rel.split('/')))) {
          throw new Error(
            `missing required scaffold file: ${join(stagedScaffold, ...rel.split('/'))}`,
          );
        }
      }
      // Build served templates from a disposable workspace: scaffold -> src/,
      // staged workbench build -> public/, then publish public/ as templates/.
      const tempRoot = mkdtempSync(join(tmpdir(), 'workbench-template-'));
      try {
        const tempSrc = join(tempRoot, 'src');
        mkdirSync(tempSrc, { recursive: true });
        cpSync(stagedScaffold, tempSrc, { recursive: true });
        console.log('\n[build] kami-design-prototype template workbench pair');
        const workbenchEntry = join(stagedSkill, 'scripts', 'workbench.mjs');
        if (!existsSync(workbenchEntry)) {
          throw new Error('missing staged bundle: kami-design-prototype/scripts/workbench.mjs');
        }
        execFileSync(process.execPath, [
          workbenchEntry,
          'build',
          '--root',
          tempRoot,
          '--toolchain',
          root,
        ]);
        const tempPublic = join(tempRoot, 'public');
        for (const rel of [
          'index.html',
          'preview.html',
          'build/workbench.js',
          'build/workbench.css',
          '.workbench-output.json',
        ]) {
          if (!existsSync(join(tempPublic, ...rel.split('/')))) {
            throw new Error(`missing staged workbench output: public/${rel}`);
          }
        }
        // Validate the staged output inventory against its marker.
        const listAll = (dir, base) => {
          const out = [];
          for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const abs = join(dir, entry.name);
            if (entry.isSymbolicLink())
              throw new Error(`staged workbench output contains symlink: ${abs}`);
            if (entry.isDirectory()) out.push(...listAll(abs, base));
            else if (entry.isFile())
              out.push(abs.slice(base.length).split(sep).join('/').replace(/^\//, ''));
          }
          return out.sort();
        };
        const actualFiles = listAll(tempPublic, tempPublic);
        const marker = JSON.parse(readFileSync(join(tempPublic, '.workbench-output.json'), 'utf8'));
        if (
          marker.owner !== 'prototype-workbench' ||
          !Array.isArray(marker.files) ||
          marker.files.length !== actualFiles.length ||
          [...marker.files].sort().some((f, i) => f !== actualFiles[i])
        ) {
          throw new Error(
            'staged workbench output marker does not match the generated file inventory',
          );
        }
        // Replace templates/ wholesale so no stale editable source dirs remain.
        const stagedTemplates = join(stagedSkill, 'assets', 'templates');
        rmSync(stagedTemplates, { recursive: true, force: true });
        cpSync(tempPublic, stagedTemplates, { recursive: true });
        if (!statSync(stagedTemplates).isDirectory()) {
          throw new Error('staged workbench templates output is not a directory');
        }
      } finally {
        rmSync(tempRoot, { recursive: true, force: true });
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
