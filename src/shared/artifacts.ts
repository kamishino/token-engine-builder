/**
 * The build artifact registry: every file a `token-engine build` can emit,
 * which of them a complete build requires, and which are emitted once per
 * theme in multi-theme builds.
 */
import type { BuildTokensOptions } from './types.js';

export type ArtifactName =
  | 'tokens.css'
  | 'tokens.scss'
  | 'tokens.js'
  | 'tokens.d.ts'
  | 'theme.css'
  | 'components.md'
  | 'DESIGN.md'
  | 'visualizer.html';

export interface ArtifactSpec {
  name: ArtifactName;
  format: string;
  category?: 'css' | 'ts';
  /** Only emitted when `BuildTokensOptions.visualizer` is true. */
  optional?: true;
  /** Required for a complete build directory. */
  required?: true;
  /** Emitted once per theme (`<name>.<theme>.<ext>`) in multi-theme builds. */
  perTheme?: true;
  options?: (
    options: Pick<BuildTokensOptions, 'selector' | 'themeDictionaries' | 'label' | 'guide'>,
  ) => Record<string, unknown>;
}

export const ARTIFACTS: readonly ArtifactSpec[] = [
  {
    name: 'tokens.css',
    format: 'token-engine/css-variables',
    category: 'css',
    required: true,
    perTheme: true,
    options: (options) => ({ selector: options.selector ?? ':root' }),
  },
  {
    name: 'tokens.scss',
    format: 'token-engine/scss-aliases',
    category: 'css',
  },
  {
    name: 'tokens.js',
    format: 'token-engine/javascript-esm',
    category: 'ts',
    options: (options) => ({ themes: options.themeDictionaries }),
  },
  {
    name: 'tokens.d.ts',
    format: 'token-engine/typescript-declarations',
    category: 'ts',
    options: (options) => ({ themes: options.themeDictionaries }),
  },
  {
    name: 'theme.css',
    format: 'tailwind/v4-theme',
    category: 'css',
    required: true,
    perTheme: true,
  },
  {
    name: 'components.md',
    format: 'token-engine/component-specs',
    category: 'css',
    required: true,
    options: (options) => ({ label: options.label ?? 'tokens' }),
  },
  {
    name: 'DESIGN.md',
    format: 'design-md/stitch',
    category: 'css',
    required: true,
    options: (options) => ({ label: options.label ?? 'tokens', guide: options.guide }),
  },
  {
    name: 'visualizer.html',
    format: 'token-engine/visualizer',
    category: 'css',
    optional: true,
    options: (options) => ({ label: options.label ?? 'tokens', guide: options.guide }),
  },
];

/** Every known output, including conditional ones; used by overwrite guards. */
export const ARTIFACT_NAMES: readonly ArtifactName[] = ARTIFACTS.map((artifact) => artifact.name);

/** Artifacts a complete build directory must carry. */
export const REQUIRED_ARTIFACT_NAMES: readonly ArtifactName[] = ARTIFACTS.filter(
  (artifact) => artifact.required === true,
).map((artifact) => artifact.name);

/** Emitted artifacts for these build options, in manifest order. */
export function selectArtifacts(options?: {
  visualizer?: boolean | undefined;
  format?: 'all' | 'css' | 'ts' | undefined;
}): ArtifactSpec[] {
  const targetCategory =
    options?.format !== undefined && options.format !== 'all' ? options.format : undefined;
  return ARTIFACTS.filter((artifact) => {
    if (artifact.optional === true && options?.visualizer !== true) return false;
    if (targetCategory !== undefined && artifact.category !== targetCategory) return false;
    return true;
  });
}

/** Emitted outputs for this build, in manifest order. */
export function artifactNames(
  options: { visualizer?: boolean | undefined; format?: 'all' | 'css' | 'ts' | undefined } = {},
): ArtifactName[] {
  return selectArtifacts(options).map((artifact) => artifact.name);
}

/** Per-theme artifact file name: `tokens.css` + `dark` → `tokens.dark.css`. */
export function perThemeArtifactName(name: string, theme: string): string {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? `${name}.${theme}` : `${name.slice(0, dot)}.${theme}${name.slice(dot)}`;
}

/** Per-theme emitted names in registry order (`tokens.<t>.css`, `theme.<t>.css`). */
export function perThemeArtifactNames(theme: string): string[] {
  return ARTIFACTS.filter((artifact) => artifact.perTheme === true).map((artifact) =>
    perThemeArtifactName(artifact.name, theme),
  );
}
