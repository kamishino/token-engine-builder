/**
 * Style Dictionary v5 ESM programmatic engine.
 *
 * Custom hooks (the v4 registration surface):
 * - `color/oklch` transform: DTCG color object → CSS `oklch()` string.
 * - `dimension/rem` transform: DTCG dimension object → rem string (16px base).
 * - `tailwind/v4-theme` format: resolved tokens → Tailwind v4 `@theme` block.
 *
 * Sources are expanded + merged here and passed to Style Dictionary as inline
 * `tokens`: SD's own glob loader (@bundled-es-modules/glob) does not survive
 * being re-bundled into a standalone .mjs, and this keeps builds portable.
 */
import StyleDictionary from 'style-dictionary';
import { componentSpecsFormat, designMdFormat } from './compiler-docs.js';
import {
  cssVariablesFormat,
  javascriptEsmFormat,
  scssAliasesFormat,
  tailwindV4ThemeFormat,
  typescriptDeclarationsFormat,
} from './compiler-formats.js';
import {
  cubicBezierCssTransform,
  dimensionRemTransform,
  durationCssTransform,
  oklchTransform,
  shadowCssTransform,
} from './compiler-transforms.js';
import { visualizerHtmlFormat } from './compiler-visualizer.js';
import type { JsonObject } from './tokens.js';

/**
 * Compile DTCG token sources into `tokens.css` (`:root` custom properties)
 * and `theme.css` (Tailwind v4 `@theme`) under `options.outDir`.
 */
/** Shared Style Dictionary hooks (transforms + formats) for every output. */
export function engineHooks() {
  return {
    transforms: {
      'color/oklch': oklchTransform as never,
      'dimension/rem': dimensionRemTransform as never,
      'duration/css': durationCssTransform as never,
      'cubicBezier/css': cubicBezierCssTransform as never,
      'shadow/css': shadowCssTransform as never,
    },
    transformGroups: {
      'token-engine/css': [
        'attribute/cti',
        'name/kebab',
        'color/oklch',
        'dimension/rem',
        'duration/css',
        'cubicBezier/css',
        'shadow/css',
      ],
    },
    formats: {
      // SD types its own format signature; FORMATS is checked at the TokenFormat boundary.
      'token-engine/css-variables': cssVariablesFormat as never,
      'token-engine/scss-aliases': scssAliasesFormat as never,
      'token-engine/javascript-esm': javascriptEsmFormat as never,
      'token-engine/typescript-declarations': typescriptDeclarationsFormat as never,
      'tailwind/v4-theme': tailwindV4ThemeFormat as never,
      'token-engine/component-specs': componentSpecsFormat as never,
      'design-md/stitch': designMdFormat as never,
      'token-engine/visualizer': visualizerHtmlFormat as never,
    },
  };
}

export interface EngineFile {
  destination: string;
  format: string;
  options?: Record<string, unknown>;
}

export function createEngine(
  tokens: JsonObject,
  files: EngineFile[],
  options: { buildPath?: string; prefix?: string; silent?: boolean | undefined } = {},
): StyleDictionary {
  return new StyleDictionary({
    tokens: tokens as never,
    hooks: engineHooks(),
    ...(options.silent ? { log: { verbosity: 'silent' } } : {}),
    platforms: {
      css: {
        transformGroup: 'token-engine/css',
        buildPath: options.buildPath ?? '',
        ...(options.prefix === undefined ? {} : { prefix: options.prefix }),
        ...(options.silent === true ? { log: { verbosity: 'silent' as const } } : {}),
        files,
      },
    },
  });
}
