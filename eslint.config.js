// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // Frozen archive snapshots stay inert: byte-preserved, never linted as app code.
  { ignores: ['docs/archive/**'] },
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'smoke/**',
      'smoke-*.mjs',
      'skills/**',
      'release/**',
      'release.tmp/**',
    ],
  },
  // Local, gitignored run artifacts: private prototype workspaces, smoke output, evaluation runs.
  { ignores: ['.smoke-run/**', 'evals/.runs/**'] },
  // Pinned upstream UI bytes: never lint or rewrite vendor code.
  {
    ignores: [
      'src/shared/templates/kami-ui/vendor/**',
      'src/skills/**/assets/**/ui/vendor/**',
      'skills/**/templates/kami-ui/vendor/**',
      'skills/**/assets/**/ui/vendor/**',
    ],
  },
  // Design workspace: generated snapshots and preserved archives stay inert;
  // authored prototype sources are browser code like the scaffold.
  {
    ignores: [
      '.kami-design/archive/**',
      '.kami-design/plans/*/review/**',
      '.kami-design/prototypes/*/public/**',
      '.kami-design/prototypes/*/src/components/color-tools.mjs',
      '.kami-design/reviews/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'vite.config.ts'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module' },
    rules: {
      // Tree-shaking contract: the monolithic colorjs.io entry must never enter a bundle.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'colorjs.io',
              message: "Use procedural partial imports from 'colorjs.io/fn' instead.",
            },
          ],
        },
      ],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { console: 'readonly', process: 'readonly' },
    },
  },
  {
    files: ['test/**/*.mjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
        fetch: 'readonly',
        AbortController: 'readonly',
        TextDecoder: 'readonly',
        URL: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        structuredClone: 'readonly',
      },
    },
  },
  {
    files: [
      'src/skills/kami-design-prototype/assets/scaffold/components/*.js',
      'src/skills/kami-design-prototype/assets/scaffold/pages/**/*.js',
      'src/skills/kami-design-prototype/assets/scaffold/project/**/*.ts',
      'src/skills/kami-design-prototype/assets/examples/**/*.js',
      'src/skills/kami-design-prototype/assets/examples/**/project/**/*.ts',
      'src/skills/kami-design-site-plan/assets/sitemap-review/workspace/*.js',
      'src/skills/kami-design-guide/assets/workspace-explorer/*.js',
      'src/shared/templates/kami-ui/dom.js',
      '.kami-design/prototypes/*/src/**/*.js',
    ],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        console: 'readonly',
        AbortController: 'readonly',
        document: 'readonly',
        EventSource: 'readonly',
        CustomEvent: 'readonly',
        getComputedStyle: 'readonly',
        HTMLElement: 'readonly',
        MutationObserver: 'readonly',
        ResizeObserver: 'readonly',
        requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        Option: 'readonly',
        fetch: 'readonly',
        history: 'readonly',
        location: 'readonly',
        navigator: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly',
        window: 'readonly',
      },
    },
  },
);
