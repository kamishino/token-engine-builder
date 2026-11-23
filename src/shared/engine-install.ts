/**
 * engine-install — copy the packaged engine into a project and keep it current.
 *
 * The project-local engine lives at `.kami-design/tools/token-engine/`. A stamp
 * beside it records the package version and a hash of the engine script, so a
 * later run can tell a current copy from an outdated one and never replaces a
 * copy without being told to upgrade.
 */
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { EXIT, type ExitCode } from './exit-codes.js';

/** Project-relative location of the project-local engine. */
export const ENGINE_INSTALL_DIR = '.kami-design/tools/token-engine';
/** Stamp file written beside the installed engine. */
export const ENGINE_STAMP = 'engine.json';
const STAMP_KIND = 'token-engine-install';
const ENGINE_SCRIPT = 'scripts/token-engine.mjs';

/** Everything the installed engine needs at runtime; nothing else is ever replaced. */
export const ENGINE_RESOURCES = [
  ENGINE_SCRIPT,
  'templates/tokens',
  'templates/visualizer',
  'templates/diagnostic-report',
  'templates/kami-ui',
  'templates/configs',
  'assets',
] as const;

export type EngineInstallState = 'missing' | 'current' | 'outdated' | 'unstamped' | 'newer';

export interface EngineStatus {
  state: EngineInstallState;
  /** Absolute path of the project-local engine directory. */
  path: string;
  /** Version recorded in the stamp; null when missing or unstamped. */
  installedVersion: string | null;
  /** Version of the package doing the check. */
  packageVersion: string;
}

export interface EngineInstallOptions {
  /** Consumer project root. */
  root: string;
  /** Root of the packaged skill that carries the engine (`scripts/`, `templates/`, `assets/`). */
  sourceRoot: string;
  /** Version of that package. */
  version: string;
  upgrade?: boolean | undefined;
  dryRun?: boolean | undefined;
}

export interface EngineInstallResult {
  code: ExitCode;
  /** State found before this run. */
  status: EngineStatus;
  /** What this run did, or would do under `dryRun`. */
  action: 'installed' | 'upgraded' | 'none' | 'refused';
  error?: string;
}

/** Hash that ignores line-ending conversion, so a Git checkout does not read as a change. */
function hashFile(path: string): string {
  const text = readFileSync(path).toString('latin1').split('\r\n').join('\n');
  return createHash('sha256').update(text, 'latin1').digest('hex');
}

function readStampVersion(engineDir: string): string | null {
  try {
    const parsed = JSON.parse(readFileSync(join(engineDir, ENGINE_STAMP), 'utf8')) as {
      kind?: unknown;
      version?: unknown;
    } | null;
    return parsed !== null && parsed.kind === STAMP_KIND && typeof parsed.version === 'string'
      ? parsed.version
      : null;
  } catch {
    return null;
  }
}

function compareVersions(a: string, b: string): number {
  const left = a.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const right = b.split('.').map((part) => Number.parseInt(part, 10) || 0);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** Read-only: compare the project-local engine with the packaged one. */
export function checkEngine(options: EngineInstallOptions): EngineStatus {
  const path = join(resolve(options.root), ...ENGINE_INSTALL_DIR.split('/'));
  const base = { path, packageVersion: options.version };
  const script = join(path, ...ENGINE_SCRIPT.split('/'));
  if (!existsSync(script)) return { ...base, state: 'missing', installedVersion: null };
  const installedVersion = readStampVersion(path);
  if (installedVersion === null) return { ...base, state: 'unstamped', installedVersion };
  const packaged = join(resolve(options.sourceRoot), ...ENGINE_SCRIPT.split('/'));
  if (existsSync(packaged) && hashFile(script) === hashFile(packaged)) {
    return { ...base, state: 'current', installedVersion };
  }
  return {
    ...base,
    state: compareVersions(installedVersion, options.version) > 0 ? 'newer' : 'outdated',
    installedVersion,
  };
}

/**
 * Install the engine into a project, or upgrade an existing copy when
 * `upgrade` is set. Only the engine's own resources are replaced; any other
 * file in the engine directory, and everything outside it, is left alone.
 */
export function installEngine(options: EngineInstallOptions): EngineInstallResult {
  const sourceRoot = resolve(options.sourceRoot);
  const status = checkEngine(options);
  const dest = status.path;

  for (const rel of ENGINE_RESOURCES) {
    if (!existsSync(join(sourceRoot, ...rel.split('/')))) {
      return {
        code: EXIT.GENERIC,
        status,
        action: 'refused',
        error: `engine package is incomplete: missing ${rel} under ${sourceRoot}`,
      };
    }
  }
  if (dest === sourceRoot || status.state === 'current') {
    return { code: EXIT.OK, status, action: 'none' };
  }
  if (status.state === 'newer') {
    return {
      code: EXIT.REFUSAL,
      status,
      action: 'refused',
      error: `the project engine (${status.installedVersion}) is newer than this package (${options.version}); update the installed skills instead of downgrading it`,
    };
  }
  if (status.state !== 'missing' && options.upgrade !== true) {
    return {
      code: EXIT.REFUSAL,
      status,
      action: 'refused',
      error: `a different engine copy exists at ${dest} (${status.installedVersion ?? 'unstamped'}); pass --upgrade to replace it with ${options.version}`,
    };
  }
  if (existsSync(dest) && !lstatSync(dest).isDirectory()) {
    return {
      code: EXIT.REFUSAL,
      status,
      action: 'refused',
      error: `engine destination is not a directory: ${dest}`,
    };
  }
  const action = status.state === 'missing' ? 'installed' : 'upgraded';
  if (options.dryRun === true) return { code: EXIT.OK, status, action };

  mkdirSync(dest, { recursive: true });
  const stage = mkdtempSync(join(dirname(dest), '.token-engine-stage-'));
  try {
    for (const rel of ENGINE_RESOURCES) {
      const staged = join(stage, ...rel.split('/'));
      mkdirSync(dirname(staged), { recursive: true });
      cpSync(join(sourceRoot, ...rel.split('/')), staged, { recursive: true });
    }
    for (const rel of ENGINE_RESOURCES) {
      const target = join(dest, ...rel.split('/'));
      rmSync(target, { recursive: true, force: true });
      mkdirSync(dirname(target), { recursive: true });
      renameSync(join(stage, ...rel.split('/')), target);
    }
    const stamp = {
      kind: STAMP_KIND,
      schemaVersion: 1,
      version: options.version,
      hash: hashFile(join(dest, ...ENGINE_SCRIPT.split('/'))),
    };
    writeFileSync(join(dest, ENGINE_STAMP), `${JSON.stringify(stamp, null, 2)}\n`, 'utf8');
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  return { code: EXIT.OK, status, action };
}
