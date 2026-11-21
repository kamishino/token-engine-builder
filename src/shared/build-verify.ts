/**
 * build-verify — Post-build consistency check: reads a build directory's
 * tokens.css/theme.css and asserts the generated internals.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function verifyGeneratedFiles(input: { css: string; theme: string }): string[] {
  const problems: string[] = [];
  if (!input.css.includes('oklch(')) problems.push('tokens.css carries no oklch() values');
  if (!/@theme\b/.test(input.theme)) problems.push('theme.css has no @theme block');
  if (!/color-/.test(input.theme)) problems.push('theme.css has no --color-* entries');
  return problems;
}

/** Read `buildDir`'s tokens.css/theme.css and verify internal consistency. */
export function verifyBuildOutputs(buildDir: string): string[] {
  const cssPath = join(buildDir, 'tokens.css');
  const themeCssPath = join(buildDir, 'theme.css');
  if (!existsSync(cssPath) || !existsSync(themeCssPath)) return [];
  return verifyGeneratedFiles({
    css: readFileSync(cssPath, 'utf8'),
    theme: readFileSync(themeCssPath, 'utf8'),
  });
}
