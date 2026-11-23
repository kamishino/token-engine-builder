/**
 * scaffold — the single writer of the companion formatter, linter and
 * transformer configs. Every file comes from the packaged `templates/configs/`
 * tree with its two placeholders substituted, so what the engine writes is
 * what the setup instructions describe.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXIT, type ExitCode } from './exit-codes.js';
import { templatePath } from './paths.js';

export interface ScaffoldConfigsOptions {
  root: string;
  formatter?: 'prettier' | 'biome' | 'none' | undefined;
  linter?: 'stylelint' | 'none' | undefined;
  /** Stylesheet language the Stylelint config targets. */
  css?: 'sass' | 'css' | 'tailwind' | undefined;
  transformer?: 'postcss' | 'none' | undefined;
  /** Project-relative posix path of the styles root. */
  stylesRoot?: string | undefined;
  /** Project-relative posix path of the derived-output directory. */
  outDir?: string | undefined;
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

const STYLELINT_TEMPLATES = {
  sass: 'stylelint.config.mjs',
  css: 'stylelint.css.config.mjs',
  tailwind: 'stylelint.tailwind.config.mjs',
} as const;

function readTemplate(name: string, stylesRoot: string, outDir: string): string {
  let text: string;
  try {
    text = readFileSync(templatePath(import.meta.url, 'configs', name), 'utf8');
  } catch (error) {
    throw new Error(`shared config template missing: configs/${name}`, { cause: error });
  }
  return text.split('__STYLES_ROOT__').join(stylesRoot).split('__OUT_DIR__').join(outDir);
}

export function scaffoldConfigs(options: ScaffoldConfigsOptions): ScaffoldConfigsResult {
  const {
    root,
    formatter = 'prettier',
    linter = 'stylelint',
    css = 'css',
    transformer = 'none',
    stylesRoot = 'src/styles',
    outDir = 'build',
    force = false,
    dryRun = false,
  } = options;
  // Destination file name → template file name.
  const plan: Array<[string, string]> = [];
  if (formatter === 'prettier') {
    plan.push(['.prettierrc.json', '.prettierrc.json'], ['.prettierignore', '.prettierignore']);
  } else if (formatter === 'biome') {
    plan.push(['biome.json', 'biome.json']);
  }
  if (linter === 'stylelint') plan.push(['stylelint.config.mjs', STYLELINT_TEMPLATES[css]]);
  if (transformer === 'postcss') {
    plan.push([
      'postcss.config.mjs',
      css === 'tailwind' ? 'postcss.tailwind.config.mjs' : 'postcss.config.mjs',
    ]);
  }

  let hadCollision = false;
  const files: ScaffoldFileResult[] = [];
  for (const [name, template] of plan) {
    const path = join(root, name);
    const content = readTemplate(template, stylesRoot, outDir);
    if (dryRun) {
      files.push({ path, status: 'planned' });
    } else if (existsSync(path) && !force) {
      hadCollision = true;
      files.push({ path, status: 'exists' });
    } else {
      writeFileSync(path, content, 'utf8');
      files.push({ path, status: 'written' });
    }
  }
  return { code: hadCollision ? EXIT.REFUSAL : EXIT.OK, files };
}
