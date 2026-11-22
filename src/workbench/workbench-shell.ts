/**
 * Scaffold stamp, shell status and safe shell upgrade.
 *
 * The shell is everything `scaffold` copies into `src/` except the two
 * project-owned roots. A stamp in the workspace root records the hash each
 * shell file had when it was scaffolded, so a later run can tell an untouched
 * older file (safe to replace) from one edited in the workspace (never
 * overwritten).
 */
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { EXIT } from '../shared/exit-codes.js';
import { WorkbenchBuildError } from './workbench-build.js';

/** Stamp file written in the workspace root by `scaffold`, `upgrade` and `upgrade --adopt`. */
export const SCAFFOLD_STAMP = '.workbench-scaffold.json';
const STAMP_KIND = 'workbench-scaffold';
/** Roots under `src/` the project owns; never part of the shell. */
const PROJECT_OWNED = ['project/', 'tokens/sandbox/'];

export type ShellFileState = 'current' | 'outdated' | 'edited' | 'different' | 'missing';

export interface ShellStatus {
  /** False for a workspace scaffolded before stamping existed. */
  stamped: boolean;
  /** Revision recorded in the stamp; null when unstamped. */
  revision: string | null;
  /** Revision of the packaged scaffold being compared against. */
  packageRevision: string;
  /** Example the workspace started from; null when none or unknown. */
  example: string | null;
  /** One entry per packaged shell file, sorted by path. */
  files: Array<{ path: string; state: ShellFileState }>;
}

export interface ShellUpgradeResult {
  status: ShellStatus;
  /** Outdated shell files replaced from the package. */
  replaced: string[];
  /** Shell files the workspace lacked. */
  added: string[];
  /** Edited files left untouched because the package did not change them. */
  kept: string[];
  /** True when this run wrote the first stamp for an unstamped workspace. */
  adopted: boolean;
  dryRun: boolean;
}

interface Stamp {
  revision: string;
  example: string | null;
  files: Record<string, string>;
}

/** Content hash that ignores line-ending conversion, so a Git checkout does not read as an edit. */
function hashFile(path: string): string {
  const text = readFileSync(path).toString('latin1').split('\r\n').join('\n');
  return createHash('sha256').update(text, 'latin1').digest('hex');
}

/** Slash-relative shell files of a packaged scaffold directory, sorted. */
export function listShellFiles(scaffoldDir: string): string[] {
  const out: string[] = [];
  const walk = (dir: string, prefix: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = `${prefix}${entry.name}`;
      if (entry.isDirectory()) {
        if (!PROJECT_OWNED.includes(`${rel}/`)) walk(join(dir, entry.name), `${rel}/`);
      } else if (entry.isFile()) {
        out.push(rel);
      }
    }
  };
  walk(scaffoldDir, '');
  return out.sort();
}

function revisionOf(files: Record<string, string>): string {
  const lines = Object.keys(files)
    .sort()
    .map((path) => `${path}:${files[path]}`);
  return createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 12);
}

function packagedHashes(scaffoldDir: string): Record<string, string> {
  const hashes: Record<string, string> = {};
  for (const rel of listShellFiles(scaffoldDir)) hashes[rel] = hashFile(join(scaffoldDir, rel));
  return hashes;
}

function writeStamp(workspaceRoot: string, stamp: Stamp): void {
  const body = {
    kind: STAMP_KIND,
    schemaVersion: 1,
    revision: stamp.revision,
    example: stamp.example,
    files: Object.fromEntries(
      Object.keys(stamp.files)
        .sort()
        .map((path) => [path, stamp.files[path]]),
    ),
  };
  writeFileSync(join(workspaceRoot, SCAFFOLD_STAMP), `${JSON.stringify(body, null, 2)}\n`, 'utf8');
}

/** Stamp a freshly scaffolded workspace whose shell files equal the package. */
export function writeScaffoldStamp(
  workspaceRoot: string,
  scaffoldDir: string,
  example: string | null,
): void {
  const files = packagedHashes(scaffoldDir);
  writeStamp(workspaceRoot, { revision: revisionOf(files), example, files });
}

function readStamp(workspaceRoot: string): Stamp | null {
  const path = join(workspaceRoot, SCAFFOLD_STAMP);
  if (!existsSync(path)) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new WorkbenchBuildError(EXIT.VALIDATION, `${SCAFFOLD_STAMP} is not valid JSON`);
  }
  const record = parsed as {
    kind?: unknown;
    schemaVersion?: unknown;
    revision?: unknown;
    example?: unknown;
    files?: unknown;
  } | null;
  if (
    record === null ||
    typeof record !== 'object' ||
    record.kind !== STAMP_KIND ||
    record.schemaVersion !== 1 ||
    typeof record.revision !== 'string' ||
    record.files === null ||
    typeof record.files !== 'object' ||
    Array.isArray(record.files)
  ) {
    throw new WorkbenchBuildError(
      EXIT.VALIDATION,
      `${SCAFFOLD_STAMP} is not a supported scaffold stamp`,
    );
  }
  const files: Record<string, string> = {};
  for (const [path, hash] of Object.entries(record.files as Record<string, unknown>)) {
    if (typeof hash === 'string') files[path] = hash;
  }
  return {
    revision: record.revision,
    example: typeof record.example === 'string' ? record.example : null,
    files,
  };
}

function requireWorkspace(root: string): string {
  const srcDir = join(root, 'src');
  if (!existsSync(join(srcDir, 'components', 'main.js'))) {
    throw new WorkbenchBuildError(
      EXIT.USAGE,
      `workspace "${root}" is not a workbench workspace (missing src/components/main.js)`,
    );
  }
  return srcDir;
}

function isRegularFile(path: string): boolean {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

/** Read-only comparison of a workspace's shell files with the packaged scaffold. */
export function readShellStatus(options: { root: string; skillRoot: string }): ShellStatus {
  const root = resolve(options.root);
  const srcDir = requireWorkspace(root);
  const scaffoldDir = join(resolve(options.skillRoot), 'assets', 'scaffold');
  const packaged = packagedHashes(scaffoldDir);
  const stamp = readStamp(root);
  const files = Object.keys(packaged)
    .sort()
    .map((path) => {
      const abs = join(srcDir, path);
      if (!isRegularFile(abs)) return { path, state: 'missing' as const };
      const actual = hashFile(abs);
      if (actual === packaged[path]) return { path, state: 'current' as const };
      if (stamp === null) return { path, state: 'different' as const };
      return {
        path,
        state: actual === stamp.files[path] ? ('outdated' as const) : ('edited' as const),
      };
    });
  return {
    stamped: stamp !== null,
    revision: stamp?.revision ?? null,
    packageRevision: revisionOf(packaged),
    example: stamp?.example ?? null,
    files,
  };
}

/**
 * Replace outdated shell files and add missing ones. Never touches a file
 * edited in the workspace: when the package also changed such a file the whole
 * upgrade is refused. An unstamped workspace is refused unless `adopt` is set,
 * which only writes a stamp for the files that already match.
 */
export function upgradeShell(options: {
  root: string;
  skillRoot: string;
  dryRun?: boolean | undefined;
  adopt?: boolean | undefined;
}): ShellUpgradeResult {
  const root = resolve(options.root);
  const srcDir = requireWorkspace(root);
  const scaffoldDir = join(resolve(options.skillRoot), 'assets', 'scaffold');
  const dryRun = options.dryRun === true;
  const packaged = packagedHashes(scaffoldDir);
  const stamp = readStamp(root);
  const status = readShellStatus({ root, skillRoot: options.skillRoot });

  if (stamp === null) {
    if (options.adopt !== true) {
      throw new WorkbenchBuildError(
        EXIT.REFUSAL,
        `workspace has no ${SCAFFOLD_STAMP}; run "upgrade --adopt" once to stamp the shell files that already match the package`,
      );
    }
    const matching: Record<string, string> = {};
    for (const file of status.files) {
      if (file.state === 'current') matching[file.path] = packaged[file.path] as string;
    }
    if (!dryRun)
      writeStamp(root, { revision: revisionOf(packaged), example: null, files: matching });
    return { status, replaced: [], added: [], kept: [], adopted: true, dryRun };
  }

  const conflicts = status.files
    .filter((file) => file.state === 'edited' && stamp.files[file.path] !== packaged[file.path])
    .map((file) => file.path);
  if (conflicts.length > 0) {
    throw new WorkbenchBuildError(
      EXIT.REFUSAL,
      `upgrade refused: ${conflicts.length} shell file(s) were edited in this workspace and also changed in the package: ${conflicts.join(', ')}. Move each edit to a project input, restore the file from the packaged scaffold, then run upgrade again.`,
    );
  }

  const replaced = status.files.filter((f) => f.state === 'outdated').map((f) => f.path);
  const added = status.files.filter((f) => f.state === 'missing').map((f) => f.path);
  const kept = status.files.filter((f) => f.state === 'edited').map((f) => f.path);
  if (!dryRun) {
    for (const path of [...replaced, ...added]) {
      const dest = join(srcDir, path);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(join(scaffoldDir, path), dest);
    }
    const files: Record<string, string> = {};
    for (const path of Object.keys(packaged)) {
      // A kept edit keeps its scaffolded hash, so it still reads as edited.
      files[path] = kept.includes(path)
        ? (stamp.files[path] as string)
        : (packaged[path] as string);
    }
    writeStamp(root, { revision: revisionOf(packaged), example: stamp.example, files });
  }
  return { status, replaced, added, kept, adopted: false, dryRun };
}
