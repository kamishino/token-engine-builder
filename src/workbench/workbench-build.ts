/**
 * Workbench workspace build orchestration: token compilation + Vite browser
 * bundle, published into an owned `public/` directory.
 *
 * Authored inputs live under `<root>/src/`; served output lives under
 * `<root>/public/`. Rebuilding edited sources requires an available Vite 8
 * toolchain (explicit `--toolchain` or a workspace/ancestor `node_modules`);
 * a missing or unsupported toolchain is a prerequisite error, never an install.
 */
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EXIT } from '../shared/exit-codes.js';
import { readWebsitePlan, websitePlanMetadata } from '../shared/website-plan.js';
import type { WebsitePlanMetadata } from '../shared/website-plan.js';
import {
  applyFontLinks,
  PROJECT_MODULE,
  projectModuleSource,
  readProjectConfig,
  type ProjectConfig,
} from './workbench-project.js';
import { buildWorkbenchTokenCss } from './workbench-tokens.js';
import type { WorkbenchTokenMetadata } from './workbench-tokens.js';

const SITE_PLAN_MODULE = 'virtual:workbench-site-plan';

/**
 * Persisted ownership identifier written to `.workbench-output.json`.
 *
 * This is a stable protocol value, not the installable skill name: existing published
 * workspaces carry it, so it stays `'prototype-workbench'` across skill renames. Changing it
 * would orphan every previously generated tree.
 */
export const WORKBENCH_OUTPUT_OWNER = 'prototype-workbench';
/** Core files every valid published tree must contain (slash-relative). */
export const WORKBENCH_OUTPUT_FILES = [
  'index.html',
  'preview.html',
  'build/workbench.js',
  'build/workbench.css',
  '.workbench-output.json',
] as const;
const OUTPUT_MARKER = '.workbench-output.json';
const REQUIRED_OUTPUT_FILES = new Set<string>(WORKBENCH_OUTPUT_FILES);

/** Files a consumer Preview may load, shared by the static origin and client export. */
export const WORKBENCH_PREVIEW_FILES = [
  'preview.html',
  'build/workbench.js',
  'build/workbench.css',
] as const;

/**
 * True for a file that belongs to the Preview payload: one of the Preview
 * documents or a validated `assets/` descendant. Membership is not path
 * safety; callers still validate the path and the output inventory.
 */
export function isPreviewOutputFile(relativePath: string): boolean {
  if ((WORKBENCH_PREVIEW_FILES as readonly string[]).includes(relativePath)) return true;
  if (!relativePath.startsWith('assets/')) return false;
  const rest = relativePath.slice('assets/'.length);
  if (rest === '') return false;
  return !rest.split('/').some((segment) => segment === '' || segment === '.' || segment === '..');
}

export class WorkbenchBuildError extends Error {
  readonly code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

export interface ResolvedViteToolchain {
  /** Directory containing the resolved vite package installation. */
  dir: string;
  version: string;
  /** Absolute entry URL used to load Vite programmatically. */
  entryUrl: string;
}

interface ViteBuildApi {
  build: (config: Record<string, unknown>) => Promise<unknown>;
}

function viteVersionAt(packageDir: string): string | undefined {
  try {
    const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8')) as {
      name?: unknown;
      version?: unknown;
    };
    if (manifest.name !== 'vite' || typeof manifest.version !== 'string') return undefined;
    return manifest.version;
  } catch {
    return undefined;
  }
}

function majorOf(version: string): number {
  const match = /^(\d+)\./.exec(version);
  return match?.[1] === undefined ? Number.NaN : Number(match[1]);
}

/**
 * Resolve Vite 8 from an explicit toolchain directory or the workspace's
 * ancestor `node_modules`. Explicit paths never fall back.
 */
export function resolveViteToolchain(
  workspaceRoot: string,
  toolchainDir?: string,
): ResolvedViteToolchain {
  if (toolchainDir !== undefined) {
    const base = resolve(toolchainDir);
    // Accept a project/checkout directory or the vite package directory itself.
    for (const candidate of [join(base, 'node_modules', 'vite'), base, join(base, 'vite')]) {
      const version = viteVersionAt(candidate);
      if (version !== undefined) {
        if (majorOf(version) !== 8) {
          throw new WorkbenchBuildError(
            EXIT.USAGE,
            `unsupported Vite toolchain at ${toolchainDir}: version ${version} (Vite 8 required)`,
          );
        }
        return {
          dir: candidate,
          version,
          entryUrl: pathToFileURL(join(candidate, 'dist', 'node', 'index.js')).href,
        };
      }
    }
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `Vite 8 toolchain not found at ${toolchainDir} (pass --toolchain pointing at a checkout with Vite 8 installed)`,
    );
  }

  let dir = resolve(workspaceRoot);
  for (;;) {
    const candidate = join(dir, 'node_modules', 'vite');
    const version = viteVersionAt(candidate);
    if (version !== undefined) {
      if (majorOf(version) !== 8) {
        throw new WorkbenchBuildError(
          EXIT.USAGE,
          `unsupported Vite ${version} found at ${candidate} (Vite 8 required)`,
        );
      }
      return {
        dir: candidate,
        version,
        entryUrl: pathToFileURL(join(candidate, 'dist', 'node', 'index.js')).href,
      };
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new WorkbenchBuildError(
    EXIT.USAGE,
    'Vite 8 toolchain not found (pass --toolchain <dir> pointing at a project or checkout with Vite 8 installed; no installation will be attempted)',
  );
}

// Dynamic import is required here: Vite is resolved from a runtime-selected
// toolchain directory, not a static dependency of this module.
async function loadVite(toolchain: ResolvedViteToolchain): Promise<ViteBuildApi> {
  try {
    const loaded = (await import(toolchain.entryUrl)) as { build?: unknown };
    if (typeof loaded.build !== 'function') throw new Error('no build export');
    return { build: loaded.build as ViteBuildApi['build'] };
  } catch (error) {
    // Fall back to resolving through the toolchain's own package entry.
    const req = createRequire(join(toolchain.dir, 'package.json'));
    const entry = req.resolve('vite');
    const loaded = (await import(pathToFileURL(entry).href)) as { build?: unknown };
    if (typeof loaded.build !== 'function') {
      throw new WorkbenchBuildError(
        EXIT.USAGE,
        `could not load Vite from ${toolchain.dir}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return { build: loaded.build as ViteBuildApi['build'] };
  }
}

function toSlashRelative(abs: string, base: string): string {
  const rel = abs.startsWith(base) ? abs.slice(base.length) : abs;
  return rel.split(sep).join('/').replace(/^\//, '');
}

/** Recursively list regular files under dir as sorted slash-relative paths. */
function listFilesRecursive(dir: string, base: string): string[] {
  const out: string[] = [];
  const walk = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const abs = join(current, entry.name);
      if (entry.isSymbolicLink()) {
        throw new WorkbenchBuildError(
          EXIT.REFUSAL,
          `refusing: symlink in output tree: ${toSlashRelative(abs, base)}`,
        );
      }
      if (entry.isDirectory()) walk(abs);
      else if (entry.isFile()) out.push(toSlashRelative(abs, base));
      else
        throw new WorkbenchBuildError(
          EXIT.REFUSAL,
          `refusing: non-regular file in output tree: ${toSlashRelative(abs, base)}`,
        );
    }
  };
  walk(dir);
  return out.sort();
}

function isSafeRelativePath(p: string): boolean {
  if (p === '' || p.startsWith('/') || p.startsWith('\\') || /^[A-Za-z]:/.test(p)) return false;
  if (p.includes('\\')) return false;
  return p.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..');
}

/**
 * Validate a published workbench output tree. Requires an existing tree with
 * a valid ownership marker listing exactly the files present (plus the core
 * HTML/compiled pair). Returns sorted slash-relative file paths including
 * the marker; throws WorkbenchBuildError with EXIT.REFUSAL on invalid output.
 */
export function validateWorkbenchOutput(outputRoot: string): string[] {
  const rootDir = resolve(outputRoot);
  if (
    !existsSync(rootDir) ||
    !lstatSync(rootDir).isDirectory() ||
    lstatSync(rootDir).isSymbolicLink()
  ) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `invalid workbench output: ${rootDir} is not an existing output directory`,
    );
  }
  const markerPath = join(rootDir, OUTPUT_MARKER);
  if (
    !existsSync(markerPath) ||
    lstatSync(markerPath).isSymbolicLink() ||
    !lstatSync(markerPath).isFile()
  ) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `invalid workbench output: missing ${OUTPUT_MARKER} in ${rootDir}`,
    );
  }
  let parsed: { owner?: unknown; files?: unknown };
  try {
    parsed = JSON.parse(readFileSync(markerPath, 'utf8')) as { owner?: unknown; files?: unknown };
  } catch {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `invalid workbench output: malformed ${OUTPUT_MARKER} in ${rootDir}`,
    );
  }
  if (parsed.owner !== WORKBENCH_OUTPUT_OWNER) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `invalid workbench output: marker owner mismatch in ${rootDir}`,
    );
  }
  if (!Array.isArray(parsed.files) || parsed.files.some((f) => typeof f !== 'string')) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `invalid workbench output: marker files must be a string array in ${rootDir}`,
    );
  }
  const listed = parsed.files as string[];
  for (const p of listed) {
    if (!isSafeRelativePath(p)) {
      throw new WorkbenchBuildError(
        EXIT.REFUSAL,
        `invalid workbench output: unsafe marker path "${p}"`,
      );
    }
  }
  if (new Set(listed).size !== listed.length) {
    throw new WorkbenchBuildError(EXIT.REFUSAL, 'invalid workbench output: duplicate marker paths');
  }
  if (!listed.includes(OUTPUT_MARKER)) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `invalid workbench output: marker does not list itself`,
    );
  }
  for (const required of REQUIRED_OUTPUT_FILES) {
    if (!listed.includes(required)) {
      throw new WorkbenchBuildError(
        EXIT.REFUSAL,
        `invalid workbench output: missing required file ${required}`,
      );
    }
  }
  const actual = listFilesRecursive(rootDir, rootDir);
  const listedSorted = [...listed].sort();
  if (actual.length !== listedSorted.length || actual.some((f, i) => f !== listedSorted[i])) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      'invalid workbench output: files on disk do not match marker inventory',
    );
  }
  return actual;
}

function prefixMetadataSources(metadata: WorkbenchTokenMetadata): WorkbenchTokenMetadata {
  const prefix = (s: string): string => (s.startsWith('src/') ? s : `src/${s}`);
  for (const ns of Object.values(metadata.namespaces)) {
    ns.sources = ns.sources.map(prefix);
    for (const entry of ns.entries) entry.source = prefix(entry.source);
    for (const entry of ns.overrides) entry.source = prefix(entry.source);
  }
  return metadata;
}

/** Copy regular files under srcAssets into publicAssets, preserving layout. */
function copyAssetsTree(srcAssets: string, destAssets: string): string[] {
  const copied: string[] = [];
  const walk = (current: string, relBase: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const abs = join(current, entry.name);
      const rel = relBase === '' ? entry.name : `${relBase}/${entry.name}`;
      if (entry.isSymbolicLink()) {
        throw new WorkbenchBuildError(
          EXIT.GENERIC,
          `workbench build failed: symlink in source assets: ${rel}`,
        );
      }
      if (entry.isDirectory()) walk(abs, rel);
      else if (entry.isFile()) {
        const dest = join(destAssets, ...rel.split('/'));
        mkdirSync(dirname(dest), { recursive: true });
        copyFileSync(abs, dest);
        copied.push(`assets/${rel}`);
      }
    }
  };
  walk(srcAssets, '');
  return copied;
}

export interface BuildWorkbenchOptions {
  /** Workspace root (cwd-relative paths resolved by the caller). */
  root: string;
  /** Explicit Vite 8 toolchain directory, if any. */
  toolchain?: string | undefined;
  /** Canonical reviewed website plan supplying structural metadata. */
  sitePlan?: string | undefined;
}

export interface ResolvedTypeScriptCompiler {
  /** Directory containing the resolved TypeScript package. */
  dir: string;
  version: string;
}

/** Resolve TypeScript beside the selected Vite toolchain; never install or fall back. */
export function resolveTypeScriptCompiler(
  toolchain: ResolvedViteToolchain,
): ResolvedTypeScriptCompiler {
  const candidate = join(dirname(toolchain.dir), 'typescript');
  let manifest: { name?: unknown; version?: unknown };
  try {
    manifest = JSON.parse(readFileSync(join(candidate, 'package.json'), 'utf8')) as {
      name?: unknown;
      version?: unknown;
    };
  } catch {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `TypeScript not found beside the Vite toolchain (${candidate}); install TypeScript 5+ where Vite 8 is available, then retry`,
    );
  }
  if (manifest.name !== 'typescript' || typeof manifest.version !== 'string') {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `TypeScript package metadata is unusable at ${candidate}`,
    );
  }
  if (majorOf(manifest.version) < 5) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `unsupported TypeScript ${manifest.version} at ${candidate} (TypeScript 5 required)`,
    );
  }
  return { dir: candidate, version: manifest.version };
}

/**
 * Check authored project TypeScript for a managed workspace. A workspace is
 * managed once it owns `src/project/`; legacy workspaces keep their Vite-only
 * behavior. Diagnostics fail the build before anything is staged or published.
 */
export function checkManagedProjectTypes(srcDir: string, toolchain: ResolvedViteToolchain): void {
  const projectDir = join(srcDir, 'project');
  const isManaged = (): boolean => {
    try {
      return lstatSync(projectDir).isDirectory() && !lstatSync(projectDir).isSymbolicLink();
    } catch {
      return false;
    }
  };
  if (!isManaged()) return;

  const configPath = join(srcDir, 'tsconfig.json');
  const configIsFile = (): boolean => {
    try {
      return lstatSync(configPath).isFile() && !lstatSync(configPath).isSymbolicLink();
    } catch {
      return false;
    }
  };
  if (!configIsFile()) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `managed project workspace requires ${configPath} (copy it from the packaged scaffold)`,
    );
  }

  const compiler = resolveTypeScriptCompiler(toolchain);
  const run = spawnSync(
    process.execPath,
    [
      join(compiler.dir, 'bin', 'tsc'),
      '--project',
      configPath,
      '--noEmit',
      '--incremental',
      'false',
      '--pretty',
      'false',
    ],
    { encoding: 'utf8', cwd: srcDir },
  );
  if (run.error !== undefined) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `could not run TypeScript ${compiler.version} from ${compiler.dir}: ${run.error.message}`,
    );
  }
  if (run.status !== 0) {
    const output = `${run.stdout ?? ''}${run.stderr ?? ''}`.split(`${srcDir}${sep}`).join('');
    throw new WorkbenchBuildError(
      EXIT.VALIDATION,
      `project TypeScript check failed:\n${output.trim() || `tsc exited with ${run.status}`}`,
    );
  }
}

export interface BuildWorkbenchResult {
  root: string;
  viteVersion: string;
  files: string[];
  sitePlan?: { path: string; planRevision: string } | undefined;
}

/**
 * Build `public/build/workbench.js` + `public/build/workbench.css` (plus the
 * source HTML and static assets) for one workspace authored under `src/`.
 * Token errors throw with EXIT.VALIDATION; output refusals with EXIT.REFUSAL;
 * toolchain/layout prerequisites with EXIT.USAGE. Any failure leaves the
 * previous published public tree untouched.
 */
export async function buildWorkbench(
  options: BuildWorkbenchOptions,
): Promise<BuildWorkbenchResult> {
  const root = resolve(options.root);
  const srcDir = join(root, 'src');
  const entry = join(srcDir, 'components', 'main.js');
  if (!existsSync(entry)) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      'Expected src/components/main.js; this workspace uses the old layout. Scaffold a new workspace and transfer authored inputs into src/.',
    );
  }
  if (!existsSync(join(srcDir, 'index.html')) || !existsSync(join(srcDir, 'preview.html'))) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `workspace "${root}" is not a workbench workspace (missing src/index.html / src/preview.html)`,
    );
  }
  const publicDir = join(root, 'public');
  if (existsSync(publicDir)) validateWorkbenchOutput(publicDir);

  let sitePlan: WebsitePlanMetadata | null = null;
  let sitePlanPath = '';
  if (options.sitePlan !== undefined) {
    sitePlanPath = resolve(options.sitePlan);
    if (sitePlanPath.startsWith(join(srcDir, 'assets') + sep)) {
      throw new WorkbenchBuildError(
        EXIT.USAGE,
        `website plan "${sitePlanPath}" is inside src/assets, which the build publishes; keep the canonical plan outside served assets`,
      );
    }
    try {
      sitePlan = websitePlanMetadata(readWebsitePlan(sitePlanPath));
    } catch (error) {
      throw new WorkbenchBuildError(
        EXIT.VALIDATION,
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  let tokenCss: string;
  let tokenMetadata: WorkbenchTokenMetadata;
  try {
    const compiled = await buildWorkbenchTokenCss(srcDir);
    tokenCss = compiled.css;
    tokenMetadata = prefixMetadataSources(compiled.metadata);
  } catch (error) {
    if (error instanceof WorkbenchBuildError) throw error;
    throw new WorkbenchBuildError(
      EXIT.VALIDATION,
      error instanceof Error ? error.message : String(error),
    );
  }
  // Project inputs: fonts from src/project/workbench.json, written into both documents.
  let projectConfig: ProjectConfig;
  try {
    projectConfig = readProjectConfig(srcDir);
  } catch (error) {
    throw new WorkbenchBuildError(
      EXIT.VALIDATION,
      error instanceof Error ? error.message : String(error),
    );
  }
  const documents = new Map<string, string>();
  for (const name of ['index.html', 'preview.html']) {
    try {
      documents.set(
        name,
        applyFontLinks(
          readFileSync(join(srcDir, name), 'utf8'),
          projectConfig.fontLinks,
          `src/${name}`,
        ),
      );
    } catch (error) {
      throw new WorkbenchBuildError(
        EXIT.USAGE,
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  const toolchain = resolveViteToolchain(root, options.toolchain);
  checkManagedProjectTypes(srcDir, toolchain);

  // Stage beside the workspace so the final rename stays on one filesystem.
  mkdirSync(root, { recursive: true });
  const tmpParent = mkdtempSync(join(root, '.workbench-tmp-'));
  const tmpPublic = join(tmpParent, 'public');
  const tmpOut = join(tmpPublic, 'build');
  const backupDir = join(tmpParent, 'previous');
  let vite: ViteBuildApi;
  try {
    vite = await loadVite(toolchain);
  } catch (error) {
    rmSync(tmpParent, { recursive: true, force: true });
    if (error instanceof WorkbenchBuildError) throw error;
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `could not load Vite from ${toolchain.dir}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  // The virtual-module resolver is the authoritative missing-input seam; Vite
  // wraps plugin throws, so remember the condition for the build catch.
  let missingPlanInput = false;
  const tokensPlugin = {
    name: 'workbench-tokens',
    resolveId(id: string) {
      if (id === 'virtual:workbench-tokens' || id === 'virtual:workbench-tokens.css') {
        return `\0${id}`;
      }
      if (id === SITE_PLAN_MODULE || id === PROJECT_MODULE) return `\0${id}`;
      return null;
    },
    load(id: string) {
      if (id === '\0virtual:workbench-tokens') {
        return `export default ${JSON.stringify(tokenMetadata)};\n`;
      }
      if (id === '\0virtual:workbench-tokens.css') return tokenCss;
      if (id === `\0${PROJECT_MODULE}`) return projectModuleSource(srcDir, projectConfig);
      if (id === `\0${SITE_PLAN_MODULE}`) {
        if (sitePlan === null) {
          missingPlanInput = true;
          throw new WorkbenchBuildError(
            EXIT.USAGE,
            'this website imports virtual:workbench-site-plan; rebuild with --site-plan <.kami-design/plans/<brief>.md> pointing at the confirmed Markdown plan',
          );
        }
        return `export default ${JSON.stringify(sitePlan)};\n`;
      }
      return null;
    },
  };

  try {
    await vite.build({
      configFile: false,
      root: srcDir,
      logLevel: 'warn',
      plugins: [tokensPlugin],
      build: {
        outDir: tmpOut,
        emptyOutDir: true,
        publicDir: false,
        cssTarget: 'esnext',
        target: 'es2022',
        sourcemap: false,
        reportCompressedSize: false,
        cssCodeSplit: false,
        lib: { entry, formats: ['es'], fileName: () => 'workbench.js', cssFileName: 'workbench' },
        rollupOptions: {
          // Keep module labels relative to this workspace, not the invoking checkout.
          cwd: srcDir,
          output: { codeSplitting: false, assetFileNames: 'workbench.css' },
        },
      },
    });
  } catch (error) {
    rmSync(tmpParent, { recursive: true, force: true });
    if (error instanceof WorkbenchBuildError) throw error;
    if (missingPlanInput) {
      throw new WorkbenchBuildError(
        EXIT.USAGE,
        'this website imports virtual:workbench-site-plan; rebuild with --site-plan <.kami-design/plans/<brief>.md> pointing at the confirmed Markdown plan',
      );
    }
    throw new WorkbenchBuildError(
      EXIT.GENERIC,
      `workbench build failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const emitted = existsSync(tmpOut) ? readdirSync(tmpOut) : [];
  if (!emitted.includes('workbench.js') || !emitted.includes('workbench.css')) {
    rmSync(tmpParent, { recursive: true, force: true });
    throw new WorkbenchBuildError(
      EXIT.GENERIC,
      `workbench build did not emit the expected pair (got: ${emitted.sort().join(', ') || 'nothing'})`,
    );
  }

  try {
    for (const [name, html] of documents) writeFileSync(join(tmpPublic, name), html, 'utf8');
    const srcAssets = join(srcDir, 'assets');
    if (existsSync(srcAssets)) {
      if (lstatSync(srcAssets).isSymbolicLink() || !lstatSync(srcAssets).isDirectory()) {
        throw new WorkbenchBuildError(
          EXIT.GENERIC,
          'workbench build failed: src/assets must be a directory',
        );
      }
      copyAssetsTree(srcAssets, join(tmpPublic, 'assets'));
    }
  } catch (error) {
    rmSync(tmpParent, { recursive: true, force: true });
    if (error instanceof WorkbenchBuildError) throw error;
    if (missingPlanInput) {
      throw new WorkbenchBuildError(
        EXIT.USAGE,
        'this website imports virtual:workbench-site-plan; rebuild with --site-plan <.kami-design/plans/<brief>.md> pointing at the confirmed Markdown plan',
      );
    }
    throw new WorkbenchBuildError(
      EXIT.GENERIC,
      `workbench build failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const files = [...listFilesRecursive(tmpPublic, tmpPublic), OUTPUT_MARKER].sort();
  const marker = `${JSON.stringify({ owner: WORKBENCH_OUTPUT_OWNER, files }, null, 2)}\n`;
  writeFileSync(join(tmpPublic, OUTPUT_MARKER), marker, 'utf8');
  try {
    const validated = validateWorkbenchOutput(tmpPublic);
    if (validated.length !== files.length || validated.some((f, i) => f !== files[i])) {
      throw new WorkbenchBuildError(
        EXIT.REFUSAL,
        'workbench build failed: staged output failed validation',
      );
    }
  } catch (error) {
    rmSync(tmpParent, { recursive: true, force: true });
    if (error instanceof WorkbenchBuildError) throw error;
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `workbench build failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  // Publish: swap the owned directory; restore on failure. If restoration
  // itself fails, retain the backup and report its absolute recovery path.
  let movedPrevious = false;
  try {
    if (existsSync(publicDir)) {
      renameSync(publicDir, backupDir);
      movedPrevious = true;
    }
    renameSync(tmpPublic, publicDir);
  } catch (error) {
    if (movedPrevious && !existsSync(publicDir)) {
      try {
        renameSync(backupDir, publicDir);
      } catch {
        throw new WorkbenchBuildError(
          EXIT.REFUSAL,
          `workbench publish failed: ${error instanceof Error ? error.message : String(error)}; previous output retained at ${backupDir}`,
        );
      }
    }
    rmSync(tmpParent, { recursive: true, force: true });
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `workbench publish failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  rmSync(tmpParent, { recursive: true, force: true });
  return {
    root,
    viteVersion: toolchain.version,
    files,
    ...(sitePlan === null
      ? {}
      : { sitePlan: { path: sitePlanPath, planRevision: sitePlan.planRevision } }),
  };
}
