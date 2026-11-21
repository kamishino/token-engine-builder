/**
 * Export an uploadable static Preview client from a published workbench
 * workspace. Reads only `<root>/public`; never builds, installs, watches or
 * publishes a hostname.
 */
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, parse, resolve } from 'node:path';
import { EXIT } from '../shared/exit-codes.js';
import { canonicalize, isWithin } from '../shared/path-containment.js';
import {
  isPreviewOutputFile,
  validateWorkbenchOutput,
  WorkbenchBuildError,
} from './workbench-build.js';

export interface ExportWorkbenchPreviewOptions {
  /** Workspace root containing the published `public/` tree. */
  root: string;
  /** Absent or empty destination directory. */
  out: string;
  /** Installed skill root that must never receive an export. */
  skillRoot: string;
}

export interface ExportWorkbenchPreviewResult {
  outDir: string;
  files: string[];
}

const MARKER = '.workbench-output.json';
const PREVIEW_PAGE = 'preview.html';

function refuse(message: string): never {
  throw new WorkbenchBuildError(EXIT.REFUSAL, message);
}

function usage(message: string): never {
  throw new WorkbenchBuildError(EXIT.USAGE, message);
}

export function exportWorkbenchPreview(
  options: ExportWorkbenchPreviewOptions,
): ExportWorkbenchPreviewResult {
  if (typeof options.root !== 'string' || options.root.trim() === '') {
    usage('export requires --root <workspace>');
  }
  if (typeof options.out !== 'string' || options.out.trim() === '') {
    usage('export requires --out <empty-directory>');
  }

  const workspaceRoot = resolve(options.root);
  const canonicalRoot = canonicalize(workspaceRoot);
  const srcDir = join(canonicalRoot, 'src');
  const publicDir = join(workspaceRoot, 'public');
  if (!existsSync(publicDir)) {
    usage(
      `workspace "${workspaceRoot}" has no published workbench output; run workbench.mjs build --root ${workspaceRoot} first`,
    );
  }

  const inventory = validateWorkbenchOutput(publicDir);
  const payload: string[] = [];
  for (const file of inventory) {
    if (file === MARKER || file === 'index.html') continue;
    if (!isPreviewOutputFile(file)) {
      refuse(`unsupported file in workbench output for export: ${file}`);
    }
    payload.push(file);
  }
  if (!payload.includes(PREVIEW_PAGE)) {
    refuse(`workbench output is missing ${PREVIEW_PAGE}`);
  }

  const canonicalOut = canonicalize(options.out);
  if (canonicalOut === parse(canonicalOut).root)
    refuse(`refusing to export at filesystem root: ${canonicalOut}`);
  if (canonicalOut === canonicalize(homedir()))
    refuse(`refusing to export at home directory: ${canonicalOut}`);
  if (isWithin(canonicalOut, canonicalize(options.skillRoot))) {
    refuse(`refusing to export inside the installed skill directory: ${canonicalOut}`);
  }
  if (canonicalOut === canonicalRoot || isWithin(canonicalRoot, canonicalOut)) {
    refuse(`refusing to export into the workspace or its ancestor: ${canonicalOut}`);
  }
  if (isWithin(canonicalOut, srcDir) || isWithin(canonicalOut, join(canonicalRoot, 'public'))) {
    refuse(`refusing to export into authored source or published output: ${canonicalOut}`);
  }

  try {
    const stats = lstatSync(canonicalOut);
    if (stats.isSymbolicLink()) refuse(`refusing to export at a symlink: ${canonicalOut}`);
    if (!stats.isDirectory()) refuse(`refusing to export at a non-directory: ${canonicalOut}`);
    if (readdirSync(canonicalOut).length > 0) {
      refuse(`refusing to export at a nonempty destination: ${canonicalOut}`);
    }
  } catch (error) {
    if (error instanceof WorkbenchBuildError) throw error;
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }

  // Every existing ancestor must be a directory so staging can be created.
  let ancestor = dirname(canonicalOut);
  for (;;) {
    try {
      if (!statSync(ancestor).isDirectory()) {
        refuse(`refusing to export below a non-directory: ${ancestor}`);
      }
      break;
    } catch (error) {
      if (error instanceof WorkbenchBuildError) throw error;
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      const parent = dirname(ancestor);
      if (parent === ancestor) break;
      ancestor = parent;
    }
  }

  mkdirSync(dirname(canonicalOut), { recursive: true });

  const markerBefore = readFileSync(join(publicDir, MARKER), 'utf8');
  const identityBefore = statSync(publicDir);

  const staging = mkdtempSync(join(dirname(canonicalOut), '.workbench-export-'));
  let published = false;
  try {
    const preview = readFileSync(join(publicDir, PREVIEW_PAGE));
    writeFileSync(join(staging, 'index.html'), preview);
    writeFileSync(join(staging, PREVIEW_PAGE), preview);
    const files = ['index.html', PREVIEW_PAGE];
    for (const file of payload) {
      if (file === PREVIEW_PAGE) continue;
      const target = join(staging, ...file.split('/'));
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(join(publicDir, ...file.split('/')), target);
      files.push(file);
    }

    const identityAfter = statSync(publicDir);
    const markerAfter = readFileSync(join(publicDir, MARKER), 'utf8');
    if (
      markerAfter !== markerBefore ||
      identityAfter.dev !== identityBefore.dev ||
      identityAfter.ino !== identityBefore.ino
    ) {
      refuse('workbench output changed during export; rebuild and export again');
    }

    // Recheck immediately before publishing: never remove a late entry.
    const state = existsSync(canonicalOut) ? readdirSync(canonicalOut).length : -1;
    if (state > 0) refuse(`refusing to export at a nonempty destination: ${canonicalOut}`);
    if (state === 0) rmdirSync(canonicalOut);
    try {
      renameSync(staging, canonicalOut);
    } catch (error) {
      if (state === 0 && !existsSync(canonicalOut)) {
        try {
          mkdirSync(canonicalOut);
        } catch {
          // Best effort: the rename error below is authoritative.
        }
      }
      throw error;
    }
    published = true;
    return { outDir: canonicalOut, files: files.slice().sort() };
  } catch (error) {
    if (error instanceof WorkbenchBuildError) throw error;
    throw new WorkbenchBuildError(
      EXIT.GENERIC,
      `workbench export failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  } finally {
    if (!published) rmSync(staging, { recursive: true, force: true });
  }
}
