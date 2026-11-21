/**
 * compiler — Public single-theme build entry (`buildTokens`) and the narrow
 * in-memory CSS seam (`compileCssDictionary`). Sibling modules own the pieces:
 * `compiler-dictionary` (resolved tokens), `compiler-transforms` (value
 * transforms), `compiler-formats` (output formats), `compiler-docs`
 * (DESIGN.md/components.md), `compiler-visualizer` (visualizer model),
 * `compiler-engine` (Style Dictionary hooks + factory), `compiler-themes`
 * (multi-theme orchestration).
 */
import StyleDictionary from 'style-dictionary';
import { artifactNames, selectArtifacts } from './artifacts.js';
import {
  extractAllTokens,
  type ResolvedToken,
  type SdToken,
} from './compiler-dictionary.js';
import { createEngine, engineHooks } from './compiler-engine.js';
import {
  dimensionPreserveTransform,
  dimensionRemTransform,
  fontFamilyCssTransform,
  fontWeightCssTransform,
} from './compiler-transforms.js';
import type { JsonObject } from './tokens.js';
import type { BuildTokensOptions } from './types.js';

export interface CompileCssDictionaryOptions {
  /** DTCG token tree (JsonObject). */
  tokens: JsonObject;
  /** CSS selector the variables are scoped under. */
  selector: string;
  /** CSS custom-property prefix (SD platform prefix). */
  prefix?: string | undefined;
  /** Preserve aliases as `var(--...)` references (default true). */
  outputReferences?: boolean | undefined;
  /** Preserve authored dimension units instead of normalizing to rem (default false). */
  preserveUnits?: boolean | undefined;
  /** Canonical dot path → full CSS custom-property name (`--...`). */
  cssNames: Record<string, string>;
  /** When set, only these canonical dot paths are emitted. */
  filterPaths?: readonly string[] | undefined;
}

export interface CompileCssDictionaryResult {
  css: string;
  /** Style Dictionary resolved dictionary entries (transformed, sorted by path). */
  tokens: ResolvedToken[];
}

/** Recursively sort object keys for deterministic dictionary output. */
function sortTree(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortTree);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortTree((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

/**
 * Narrow CSS compilation seam: resolve + format a DTCG tree to scoped CSS
 * custom properties in memory, without touching the filesystem or the
 * managed `buildTokens` output set/defaults.
 */
export async function compileCssDictionary(
  options: CompileCssDictionaryOptions,
): Promise<CompileCssDictionaryResult> {
  const { selector, prefix, cssNames } = options;
  const outputReferences = options.outputReferences ?? true;
  const preserveUnits = options.preserveUnits ?? false;
  const filterSet =
    options.filterPaths === undefined ? undefined : new Set(options.filterPaths);
  const nameTransform = {
    name: 'workbench/css-name',
    type: 'name' as const,
    transform: (token: SdToken) => {
      const mapped = cssNames[token.path.join('.')];
      if (mapped !== undefined) return mapped.replace(/^--/, '');
      return token.name;
    },
  };
  const base = engineHooks();
  const dimensionName = preserveUnits ? 'dimension/preserve' : 'dimension/rem';
  const hooks = {
    transforms: {
      ...base.transforms,
      [dimensionName]: (preserveUnits
        ? dimensionPreserveTransform
        : dimensionRemTransform) as never,
      'fontFamily/css': fontFamilyCssTransform as never,
      'fontWeight/css': fontWeightCssTransform as never,
      'workbench/css-name': nameTransform as never,
    },
    transformGroups: {
      'workbench/css': [
        'attribute/cti',
        'workbench/css-name',
        'color/oklch',
        dimensionName,
        'duration/css',
        'cubicBezier/css',
        'shadow/css',
        'fontFamily/css',
        'fontWeight/css',
      ],
    },
    formats: base.formats,
  };
  const sd = new StyleDictionary({
    tokens: sortTree(options.tokens) as never,
    hooks: hooks as never,
    log: { verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'workbench/css',
        buildPath: '',
        ...(prefix === undefined ? {} : { prefix }),
        files: [
          {
            format: 'token-engine/css-variables',
            filter: filterSet
              ? ((token: SdToken) => filterSet.has(token.path.join('.'))) as never
              : undefined,
            options: { selector, outputReferences, showFileHeader: false },
          },
        ],
      },
    },
  } as never);
  const dictionary = await sd.getPlatformTokens('css');
  const formatted = await sd.formatPlatform('css');
  const output = formatted.find((entry) => typeof entry.output === 'string')?.output;
  if (typeof output !== 'string') {
    throw new Error('compileCssDictionary: Style Dictionary produced no CSS output');
  }
  const tokens = extractAllTokens(dictionary);
  tokens.sort((a, b) => a.path.join('.').localeCompare(b.path.join('.')));
  return { css: output, tokens };
}

export interface CompiledOutputs {
  /** Artifact file name → build path, in manifest order. */
  artifacts: Record<string, string>;
}

export async function buildTokens(options: BuildTokensOptions): Promise<CompiledOutputs> {
  const buildPath = options.outDir.endsWith('/') ? options.outDir : `${options.outDir}/`;
  const sd = createEngine(
    options.tokens,
    selectArtifacts(options).map(
      (artifact) => ({
        destination: artifact.name,
        format: artifact.format,
        ...(artifact.options === undefined ? {} : { options: artifact.options(options) }),
      }),
    ),
    { buildPath, ...(options.prefix === undefined ? {} : { prefix: options.prefix }), silent: options.silent },
  );
  await sd.buildAllPlatforms();
  const artifacts = Object.fromEntries(
    artifactNames(options).map((name) => [name, `${buildPath}${name}`]),
  );
  return { artifacts };
}
