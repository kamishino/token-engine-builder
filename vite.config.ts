import { readFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { discoverSkillEntries } from './scripts/build-engine.mjs';

const rootDir = dirname(fileURLToPath(import.meta.url));
const engineVersion = (
  JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8')) as { version: string }
).version;
const skillsDir = resolve(rootDir, 'src/skills');
const buildDir = process.env['SKILL_BUILD_DIR'];
if (buildDir === undefined || buildDir === '') {
  throw new Error('Use npm run build to publish skill packages safely.');
}

// `npm run build` (scripts/build-all.mjs) builds ONE skill per Vite pass via
// SKILL_ENTRY=<skill>, so Rollup inlines shared code into that skill's .mjs
// instead of emitting a shared chunk — each staged skill folder
// must run standalone after being copied to an agent's skills directory.
const onlySkill = process.env['SKILL_ENTRY'];
const cliEntry = resolve(rootDir, 'src/cli/index.ts');
// Internal portable browser helper: built from the shared color SDK into
// staged scaffold/components/color-tools.mjs (not a public script entry).
const portableHelperEntry = 'kami-design-prototype/assets/scaffold/components/color-tools';
const portableHelperSource = resolve(rootDir, 'src/workbench/workbench-colors.ts');
const allEntries: Record<string, string> = {
  ...discoverSkillEntries(skillsDir),
  'kami-design-tokens/scripts/token-engine': cliEntry,
  [portableHelperEntry]: portableHelperSource,
};
// The helper is internal: never emit it as a public scripts/*.mjs entry.
delete allEntries['kami-design-prototype/scripts/color-tools'];
const entries =
  onlySkill === undefined
    ? allEntries
    : Object.fromEntries(
        Object.entries(allEntries).filter(
          ([key]) => key === onlySkill || key.startsWith(`${onlySkill}/`),
        ),
      );
const singleEntry = Object.keys(entries).length === 1;
const portableHelperBuild = singleEntry && onlySkill === portableHelperEntry;
export default defineConfig({
  // The bundled engine reports the package version it was built from.
  define: { __ENGINE_VERSION__: JSON.stringify(engineVersion) },
  resolve: {
    alias: { '@shared': resolve(rootDir, 'src/shared') },
    conditions: portableHelperBuild ? [] : ['node'],
  },
  // Portable browser helper: no SSR transform, no Node target, no shebang.
  ...(portableHelperBuild
    ? { ssr: { target: 'node', noExternal: ['colorjs.io'], resolve: { conditions: [] } } }
    : { ssr: { target: 'node', noExternal: true, resolve: { conditions: ['node'] } } }),
  environments: portableHelperBuild ? {} : { ssr: { resolve: { conditions: ['node'] } } },
  build: {
    ssr: true,
    outDir: buildDir,
    emptyOutDir: false,
    target: portableHelperBuild ? 'es2022' : 'node20',
    // Vite 8 / Rolldown: default minifier is Oxc (replaces 'esbuild').
    sourcemap: false,
    reportCompressedSize: false,
    rollupOptions: {
      input: entries,
      // Inline every npm dependency; Node built-ins (`node:*` and bare) stay external.
      // Exception: prettier — style-dictionary lazy-imports it only inside its
      // JS/TS output formats, which this engine never emits (all formats are
      // custom hooks); externalizing keeps ~450 kB of dead parser out.
      external: [/^node:/, /^prettier(\/.*)?$/, /^playwright(-core)?(\/.*)?$/, ...builtinModules],
      // style-dictionary's fs-node entry swaps memfs → node:fs via a top-level
      // setFs() call; Rolldown drops it under a blanket `false`, so that one
      // module keeps its side effects.
      treeshake: { moduleSideEffects: (id: string) => id.endsWith('fs-node.js') },
      output: {
        format: 'es',
        entryFileNames: '[name].mjs',
        chunkFileNames: '_chunks/[name]-[hash].mjs',
        ...(portableHelperBuild ? {} : { banner: '#!/usr/bin/env node' }),
        ...(singleEntry ? { codeSplitting: false } : {}),
      },
    },
  },
});
