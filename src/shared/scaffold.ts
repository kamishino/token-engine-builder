/**
 * scaffold — Companion config generation for Prettier, Biome, Stylelint, and Tailwind.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXIT, type ExitCode } from './exit-codes.js';

export interface ScaffoldConfigsOptions {
  root: string;
  formatter?: 'prettier' | 'biome' | 'none' | undefined;
  linter?: 'stylelint' | 'eslint' | 'none' | undefined;
  css?: 'native' | 'tailwind' | undefined;
  force?: boolean | undefined;
  dryRun?: boolean | undefined;
}

export interface ScaffoldFileResult {
  path: string;
  status: 'planned' | 'written' | 'exists';
}

export interface ScaffoldConfigsResult {
  code: ExitCode;
  files: ScaffoldFileResult[];
}

export function scaffoldConfigs(options: ScaffoldConfigsOptions): ScaffoldConfigsResult {
  const {
    root,
    formatter = 'prettier',
    linter = 'stylelint',
    css = 'native',
    force = false,
    dryRun = false,
  } = options;
  const scaffolds: Array<{ path: string; content: string }> = [];

  if (formatter === 'prettier') {
    scaffolds.push({
      path: join(root, '.prettierrc.json'),
      content:
        JSON.stringify({ semi: true, singleQuote: true, trailingComma: 'all' }, null, 2) + '\n',
    });
  } else if (formatter === 'biome') {
    scaffolds.push({
      path: join(root, 'biome.json'),
      content:
        JSON.stringify(
          {
            $schema: 'https://biomejs.dev/schemas/2.6.3/schema.json',
            formatter: { enabled: true, indentStyle: 'space', lineWidth: 100 },
          },
          null,
          2,
        ) + '\n',
    });
  }

  if (linter === 'stylelint') {
    scaffolds.push({
      path: join(root, '.stylelintrc.json'),
      content: JSON.stringify({ rules: { 'color-no-hex': true } }, null, 2) + '\n',
    });
  } else if (linter === 'eslint') {
    scaffolds.push({
      path: join(root, '.eslintrc.json'),
      content:
        JSON.stringify(
          {
            rules: {
              'no-restricted-properties': [
                'error',
                {
                  property: 'style',
                  message: 'Use design tokens custom properties instead of inline styles.',
                },
              ],
            },
          },
          null,
          2,
        ) + '\n',
    });
  }

  if (css === 'tailwind') {
    scaffolds.push({
      path: join(root, 'theme.import.css'),
      content: '@import "tailwindcss";\n@import "./build/theme.css";\n',
    });
  } else if (css === 'native') {
    scaffolds.push({
      path: join(root, 'tokens.import.css'),
      content: '@import "./build/tokens.css";\n',
    });
  }

  let hadCollision = false;
  const files: ScaffoldFileResult[] = [];
  for (const item of scaffolds) {
    if (dryRun) {
      files.push({ path: item.path, status: 'planned' });
    } else if (existsSync(item.path) && !force) {
      hadCollision = true;
      files.push({ path: item.path, status: 'exists' });
    } else {
      writeFileSync(item.path, item.content, 'utf8');
      files.push({ path: item.path, status: 'written' });
    }
  }
  return { code: hadCollision ? EXIT.REFUSAL : EXIT.OK, files };
}
