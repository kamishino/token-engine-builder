/**
 * Workbench workspace build orchestration: token compilation + Vite browser
 * bundle, published atomically into an owned `build/` directory.
 *
 * Rebuilding edited sources requires an available Vite 8 toolchain (explicit
 * `--toolchain` or a workspace/ancestor `node_modules`); a missing or
 * unsupported toolchain is a prerequisite error, never an install.
 */
import { createRequire } from 'node:module';
import {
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
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EXIT } from './exit-codes.js';
import { buildWorkbenchTokenCss } from './workbench-tokens.js';

export const WORKBENCH_OUTPUT_OWNER = 'prototype-workbench';
export const WORKBENCH_OUTPUT_FILES = ['workbench.js', 'workbench.css', '.workbench-output.json'] as const;
const OUTPUT_MARKER = '.workbench-output.json';
const ALLOWED_BUILD_FILES = new Set<string>(WORKBENCH_OUTPUT_FILES);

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
        return { dir: candidate, version, entryUrl: pathToFileURL(join(candidate, 'dist', 'node', 'index.js')).href };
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
      return { dir: candidate, version, entryUrl: pathToFileURL(join(candidate, 'dist', 'node', 'index.js')).href };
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

function assertOwnedBuildDir(buildDir: string): void {
  if (!existsSync(buildDir)) return;
  if (lstatSync(buildDir).isSymbolicLink()) {
    throw new WorkbenchBuildError(EXIT.REFUSAL, `refusing to build: ${buildDir} is a symlink`);
  }
  const marker = join(buildDir, OUTPUT_MARKER);
  let owned = false;
  if (existsSync(marker)) {
    try {
      const parsed = JSON.parse(readFileSync(marker, 'utf8')) as { owner?: unknown };
      owned = parsed.owner === WORKBENCH_OUTPUT_OWNER;
    } catch {
      owned = false;
    }
  }
  if (!owned) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `refusing to build: ${buildDir} exists and is not owned by ${WORKBENCH_OUTPUT_OWNER} (missing or mismatched ${OUTPUT_MARKER})`,
    );
  }
  for (const entry of readdirSync(buildDir)) {
    if (!ALLOWED_BUILD_FILES.has(entry)) {
      throw new WorkbenchBuildError(
        EXIT.REFUSAL,
        `refusing to build: unexpected file in owned output directory: ${entry}`,
      );
    }
  }
}

export interface BuildWorkbenchOptions {
  /** Workspace root (cwd-relative paths resolved by the caller). */
  root: string;
  /** Explicit Vite 8 toolchain directory, if any. */
  toolchain?: string | undefined;
}

export interface BuildWorkbenchResult {
  root: string;
  viteVersion: string;
  files: string[];
}

/**
 * Build `build/workbench.js` + `build/workbench.css` for one workspace.
 * Token errors throw with EXIT.VALIDATION; output refusals with EXIT.REFUSAL;
 * toolchain prerequisites with EXIT.USAGE. Any failure leaves the previous
 * published pair untouched.
 */
export async function buildWorkbench(options: BuildWorkbenchOptions): Promise<BuildWorkbenchResult> {
  const root = resolve(options.root);
  const entry = join(root, 'components', 'main.js');
  if (!existsSync(entry)) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `workspace "${root}" is not a workbench workspace (missing components/main.js)`,
    );
  }
  if (!existsSync(join(root, 'index.html')) || !existsSync(join(root, 'preview.html'))) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `workspace "${root}" is not a workbench workspace (missing index.html / preview.html)`,
    );
  }


  let tokenCss: string;
  let tokenMetadata: unknown;
  try {
    const compiled = await buildWorkbenchTokenCss(root);
    tokenCss = compiled.css;
    tokenMetadata = compiled.metadata;
  } catch (error) {
    throw new WorkbenchBuildError(
      EXIT.VALIDATION,
      error instanceof Error ? error.message : String(error),
    );
  }
  const toolchain = resolveViteToolchain(root, options.toolchain);

  const buildDir = join(root, 'build');
  assertOwnedBuildDir(buildDir);

  // Build beside the published directory so the final rename stays on one
  // filesystem; the temp directory is removed on every failure path.
  const parent = dirname(buildDir);
  mkdirSync(parent, { recursive: true });
  const tmpParent = mkdtempSync(join(parent, '.workbench-tmp-'));
  const tmpOut = join(tmpParent, 'out');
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

  const tokensPlugin = {
    name: 'workbench-tokens',
    resolveId(id: string) {
      if (id === 'virtual:workbench-tokens' || id === 'virtual:workbench-tokens.css') {
        return `\0${id}`;
      }
      return null;
    },
    load(id: string) {
      if (id === '\0virtual:workbench-tokens') {
        return `export default ${JSON.stringify(tokenMetadata)};\n`;
      }
      if (id === '\0virtual:workbench-tokens.css') return tokenCss;
      return null;
    },
  };

  try {
    await vite.build({
      configFile: false,
      root,
      logLevel: 'warn',
      plugins: [tokensPlugin],
      build: {
        outDir: tmpOut,
        emptyOutDir: true,
        target: 'es2022',
        sourcemap: false,
        reportCompressedSize: false,
        cssCodeSplit: false,
        lib: { entry, formats: ['es'], fileName: () => 'workbench.js', cssFileName: 'workbench' },
        rollupOptions: {
          output: { codeSplitting: false, assetFileNames: 'workbench.css' },
        },
      },
    });
  } catch (error) {
    rmSync(tmpParent, { recursive: true, force: true });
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

  const marker = `${JSON.stringify({ owner: WORKBENCH_OUTPUT_OWNER, files: [...WORKBENCH_OUTPUT_FILES] }, null, 2)}\n`;
  writeFileSync(join(tmpOut, OUTPUT_MARKER), marker, 'utf8');

  // Publish atomically: swap the owned directory; restore on failure.
  let movedPrevious = false;
  try {
    if (existsSync(buildDir)) {
      renameSync(buildDir, backupDir);
      movedPrevious = true;
    }
    renameSync(tmpOut, buildDir);
  } catch (error) {
    if (movedPrevious && !existsSync(buildDir)) {
      try {
        renameSync(backupDir, buildDir);
      } catch {
        /* best-effort rollback */
      }
    }
    rmSync(tmpParent, { recursive: true, force: true });
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `workbench publish failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  rmSync(tmpParent, { recursive: true, force: true });
  return { root, viteVersion: toolchain.version, files: [...WORKBENCH_OUTPUT_FILES] };
}

