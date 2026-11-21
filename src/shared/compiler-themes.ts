/**
 * compiler-themes — Multi-theme orchestration: per-theme artifacts, scoped
 * theme overrides appended to tokens.css, and `loadThemeTokens` for profiles.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { ARTIFACTS, perThemeArtifactName, perThemeArtifactNames } from './artifacts.js';
import { buildTokens, type CompiledOutputs } from './compiler.js';
import { extractAllTokens, ResolvedDictionary, type SdToken } from './compiler-dictionary.js';
import { createEngine, type EngineFile } from './compiler-engine.js';
import { toIdentifier } from './compiler-formats.js';
import { loadTokenTree } from './tokens.js';
import type { BuildTokensOptions } from './types.js';

export function themeSelector(themeName: string, baseSelector: string): string {
  const parts = baseSelector.split(',').map((p) => p.trim());
  const scopedParts = parts.map((part) => {
    if (part === ':root') return `[data-theme="${themeName}"]`;
    if (part === ':host') return `:host([data-theme="${themeName}"])`;
    if (part.startsWith(':host(')) return `:host([data-theme="${themeName}"])`;
    return `[data-theme="${themeName}"] ${part}, ${part}[data-theme="${themeName}"]`;
  });
  return scopedParts.join(', ');
}

export interface BuildMultiThemeOptions {
  tokensDir: string;
  themes: string[];
  defaultTheme?: string | undefined;
  outDir: string;
  prefix?: string | undefined;
  selector?: string | undefined;
  format?: 'all' | 'css' | 'ts' | undefined;
  guide?: BuildTokensOptions['guide'] | undefined;
  visualizer?: boolean | undefined;
  silent?: boolean | undefined;
}

export async function buildMultiThemeTokens(
  options: BuildMultiThemeOptions,
): Promise<CompiledOutputs> {
  const defaultTheme =
    options.defaultTheme ??
    (options.themes.includes('light') ? 'light' : (options.themes[0] ?? 'light'));
  const buildPath = options.outDir.endsWith('/') ? options.outDir : `${options.outDir}/`;
  const themeDictionaries: Record<string, Record<string, string>> = {};
  const themeRawTokens: Record<string, SdToken[]> = {};
  const perThemeArtifacts: Record<string, string> = {};
  const trees = new Map<string, ReturnType<typeof loadTokenTree>>();
  const cache = new Map<string, unknown>();

  for (const t of options.themes) {
    const tree = loadTokenTree(options.tokensDir, { theme: t, cache });
    trees.set(t, tree);
    const merged = tree.merged;
    const perThemeFiles: EngineFile[] = ARTIFACTS.filter(
      (artifact) => artifact.perTheme === true,
    ).map((artifact) => ({
      destination: perThemeArtifactName(artifact.name, t),
      format: artifact.format,
      ...(artifact.options === undefined ? {} : { options: artifact.options(options) }),
    }));
    const themeEngine = createEngine(merged, perThemeFiles, {
      buildPath,
      ...(options.prefix === undefined ? {} : { prefix: options.prefix }),
      silent: options.silent,
    });
    await themeEngine.buildAllPlatforms();
    for (const name of perThemeArtifactNames(t)) {
      perThemeArtifacts[name] = `${buildPath}${name}`;
    }

    const dict = await themeEngine.getPlatformTokens('css');
    const rawTokens = extractAllTokens(dict);
    themeRawTokens[t] = rawTokens;
    const dictMap: Record<string, string> = {};
    for (const tok of rawTokens) {
      dictMap[toIdentifier(tok.name)] = String(tok.value ?? tok.$value ?? '');
    }
    themeDictionaries[t] = dictMap;
  }

  const defaultTree =
    trees.get(defaultTheme) ??
    loadTokenTree(options.tokensDir, { theme: defaultTheme, cache });
  const defaultOutputs = await buildTokens({
    tokens: defaultTree.merged,
    outDir: options.outDir,
    label: defaultTheme,
    themeDictionaries,
    ...(options.prefix === undefined ? {} : { prefix: options.prefix }),
    ...(options.selector === undefined ? {} : { selector: options.selector }),
    ...(options.format === undefined ? {} : { format: options.format }),
    ...(options.guide === undefined ? {} : { guide: options.guide }),
    ...(options.visualizer === undefined ? {} : { visualizer: options.visualizer }),
    ...(options.silent === undefined ? {} : { silent: options.silent }),
  });

  const tokensCssPath = `${buildPath}tokens.css`;
  if (existsSync(tokensCssPath)) {
    let tokensCss = readFileSync(tokensCssPath, 'utf8');
    const baseSelector = options.selector ?? ':root';
    const defaultTokens = themeDictionaries[defaultTheme] ?? {};

    for (const t of options.themes) {
      if (t === defaultTheme) continue;
      const thisThemeTokens = themeDictionaries[t] ?? {};
      const changedTokens: Array<{ name: string; value: string }> = [];
      for (const tok of themeRawTokens[t] ?? []) {
        const id = toIdentifier(tok.name);
        if (thisThemeTokens[id] !== defaultTokens[id]) {
          const varName = options.prefix ? `--${options.prefix}-${tok.name}` : `--${tok.name}`;
          changedTokens.push({ name: varName, value: String(tok.value ?? tok.$value ?? '') });
        }
      }
      if (changedTokens.length === 0) continue;

      const varLines = changedTokens.map((c) => `  ${c.name}: ${c.value};`).join('\n');
      const scopedSel = themeSelector(t, baseSelector);

      if (t === 'dark') {
        tokensCss += `\n/* Dark theme automatic media query override */\n@media (prefers-color-scheme: dark) {\n  ${baseSelector} {\n${varLines}\n  }\n}\n`;
        tokensCss += `\n/* Dark theme data-theme override */\n${scopedSel} {\n${varLines}\n}\n`;
      } else {
        tokensCss += `\n/* [data-theme="${t}"] override */\n${scopedSel} {\n${varLines}\n}\n`;
      }
    }
    writeFileSync(tokensCssPath, tokensCss, 'utf8');
  }

  return {
    artifacts: {
      ...defaultOutputs.artifacts,
      ...perThemeArtifacts,
    },
  };
}

/** Load one theme's resolved tokens (UI profiles): raw tokens + path → value map. */
export async function loadThemeTokens(
  tokensDir: string,
  theme: string,
): Promise<ResolvedDictionary> {
  const merged = loadTokenTree(tokensDir, { theme }).merged;
  const sd = createEngine(merged, [
    { destination: 'tokens.css', format: 'token-engine/css-variables' },
  ]);
  const dictionary = (await sd.getPlatformTokens('css')) as unknown as { allTokens: SdToken[] };
  return new ResolvedDictionary(dictionary.allTokens);
}
