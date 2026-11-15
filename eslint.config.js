// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // Frozen archive snapshots stay inert: byte-preserved, never linted as app code.
  { ignores: ['docs/archive/prototype-workbench/**'] },
  { ignores: ['dist/**', 'node_modules/**', 'smoke/**', 'smoke-*.mjs', 'skills/**'] },
  // Local, gitignored run artifacts: private prototype workspaces and smoke output.
  { ignores: ['.smoke-run/**'] },
  // Design workspace: generated snapshots and preserved archives stay inert;
  // authored prototype sources are browser code like the scaffold.
  {
    ignores: [
      'design/archive/**',
      'design/prototypes/*/public/**',
      'design/prototypes/*/src/components/color-tools.mjs',
      'design/reviews/**',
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
    files: [
      'src/skills/prototype-workbench/assets/scaffold/components/*.js',
      'src/skills/prototype-workbench/assets/examples/**/*.js',
      'design/prototypes/*/src/**/*.js',
    ],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        console: 'readonly',
        AbortController: 'readonly',
        document: 'readonly',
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
