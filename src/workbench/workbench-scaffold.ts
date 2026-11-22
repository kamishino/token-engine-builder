/**
 * Deterministic workbench workspace scaffolding.
 *
 * Copies the packaged editable foundation (`assets/scaffold/`) into
 * `<root>/src/` and the prebuilt served output (`assets/templates/`) into
 * `<root>/public/`, optionally overlaying a built-in worked example onto
 * `src/`. The complete workspace is staged beside its canonical destination
 * and renamed into place only after every resource check and copy succeeds,
 * so failures never leave a partially created workspace behind.
 */
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmdirSync,
  rmSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, parse, resolve } from 'node:path';
import { EXIT, type ExitCode } from '../shared/exit-codes.js';
import { canonicalize, isWithin } from '../shared/path-containment.js';
import { validateWorkbenchOutput, WorkbenchBuildError } from './workbench-build.js';
import { writeScaffoldStamp } from './workbench-shell.js';

export class WorkbenchScaffoldError extends Error {
  readonly code: ExitCode;
  constructor(code: ExitCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
  }
}

export interface ScaffoldWorkbenchOptions {
  /** Workspace root (cwd-relative paths resolved by the caller). */
  root: string;
  /** Installed skill root supplying `assets/scaffold`, `assets/templates`, `assets/examples`. */
  skillRoot: string;
  /** Built-in worked example overlay, if any. */
  example?: string | undefined;
}

export interface ScaffoldWorkbenchResult {
  root: string;
  sourceDir: string;
  publicDir: string;
  needsBuild: boolean;
}

export const SCAFFOLD_EXAMPLES = ['sample-library', 'booking', 'electronics-store'] as const;

const REQUIRED_SCAFFOLD_FILES = [
  'index.html',
  'preview.html',
  'tsconfig.json',
  'components/main.js',
  'components/website.js',
  'components/color-tools.mjs',
  'styles/main.css',
  'styles/ui-bindings.css',
  'project/index.ts',
  'project/env.d.ts',
  'project/styles.css',
  'project/pages/foundation.html',
  'project/catalog/catalog.ts',
  'project/components/foundation-demo/foundation-demo.ts',
  'project/components/foundation-demo/foundation-demo.specimens.ts',
  'ui/components.html',
  'ui/presentation.css',
  'ui/dom.js',
  'ui/CONTRACT.md',
  'ui/vendor/basecoat-1.1.0/basecoat.cdn.min.css',
  'ui/vendor/basecoat-1.1.0/basecoat.min.js',
  'ui/vendor/basecoat-1.1.0/sidebar.min.js',
  'ui/vendor/basecoat-1.1.0/tabs.min.js',
  'ui/vendor/basecoat-1.1.0/LICENSE.md',
  'ui/vendor/basecoat-1.1.0/integrity.json',
  'tokens/sandbox/primitive.tokens.json',
  'tokens/sandbox/semantic.tokens.json',
  'tokens/sandbox/component.tokens.json',
  'tokens/sandbox/overrides/mobile.tokens.json',
  'tokens/shell/primitive.tokens.json',
  'tokens/shell/semantic.tokens.json',
  'tokens/shell/component.tokens.json',
  'tokens/shell/overrides/mobile.tokens.json',
] as const;

/** Each worked example overlays only its project subtree; the scaffold entry stays unless replaced. */
const REQUIRED_EXAMPLE_FILES: Record<(typeof SCAFFOLD_EXAMPLES)[number], readonly string[]> = {
  booking: [
    'project/index.ts',
    'project/styles.css',
    'project/pages/booking.html',
    'project/components/booking/booking.ts',
    'project/components/booking/booking.html',
    'project/components/booking/booking.css',
    'project/components/booking/booking.specimens.ts',
    'project/pages/booking-pages.ts',
    'project/catalog/catalog.ts',
  ],
  'sample-library': [
    'project/index.ts',
    'project/styles.css',
    'project/components/sample-library/sample-specimens.ts',
    'project/components/sample-library/sample-library.specimens.ts',
    'project/catalog/catalog.ts',
  ],
  'electronics-store': [
    'project/index.ts',
    'project/styles.css',
    'project/components/site/site.ts',
    'project/components/storefront/storefront.ts',
    'project/components/storefront/storefront.css',
    'project/components/storefront/storefront.specimens.ts',
    'project/icons.ts',
    'project/icons-LICENSE.txt',
    'project/workbench.json',
    'project/catalog/catalog.ts',
    'website-plan.md',
  ],
};

function scaffoldFail(message: string, options?: ErrorOptions): never {
  throw new WorkbenchScaffoldError(EXIT.GENERIC, message, options);
}

function requireRegularFile(abs: string): void {
  let stat;
  try {
    stat = lstatSync(abs);
  } catch (error) {
    scaffoldFail(`scaffold resource missing: ${abs}`, { cause: error });
  }
  if (stat!.isSymbolicLink() || !stat!.isFile()) {
    scaffoldFail(`scaffold resource is not a regular file: ${abs}`);
  }
}

/** Recursively copy regular files, rejecting symlinks and non-regular files. */
function copyTree(srcDir: string, destDir: string): void {
  let stat;
  try {
    stat = lstatSync(srcDir);
  } catch (error) {
    scaffoldFail(`scaffold resource missing: ${srcDir}`, { cause: error });
  }
  if (stat!.isSymbolicLink() || !stat!.isDirectory()) {
    scaffoldFail(`scaffold resource is not a directory: ${srcDir}`);
  }
  mkdirSync(destDir, { recursive: true });
  const walk = (current: string, target: string): void => {
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch (error) {
      scaffoldFail(`scaffold copy failed: ${current}`, { cause: error });
    }
    for (const entry of entries!) {
      const abs = join(current, entry.name);
      const dest = join(target, entry.name);
      if (entry.isSymbolicLink()) {
        scaffoldFail(`scaffold copy failed: symlink in packaged resources: ${abs}`);
      } else if (entry.isDirectory()) {
        walk(abs, dest);
      } else if (entry.isFile()) {
        try {
          mkdirSync(dirname(dest), { recursive: true });
          copyFileSync(abs, dest);
        } catch (error) {
          scaffoldFail(`scaffold copy failed: ${abs} -> ${dest}`, { cause: error });
        }
      } else {
        scaffoldFail(`scaffold copy failed: non-regular file in packaged resources: ${abs}`);
      }
    }
  };
  walk(srcDir, destDir);
}

type DestinationState = { exists: boolean; emptyDir: boolean };

/**
 * Refuse unsafe destinations with EXIT.REFUSAL. `resolvedDest` is checked
 * with lstat so a symlinked destination itself is rejected even though
 * canonicalization would resolve it to its target.
 */
function checkDestination(
  resolvedDest: string,
  canonicalDest: string,
  skillCanonical: string,
): DestinationState {
  if (canonicalDest === parse(canonicalDest).root) {
    throw new WorkbenchScaffoldError(
      EXIT.REFUSAL,
      `refusing to scaffold at filesystem root: ${canonicalDest}`,
    );
  }
  if (canonicalDest === canonicalize(homedir())) {
    throw new WorkbenchScaffoldError(
      EXIT.REFUSAL,
      `refusing to scaffold at home directory: ${canonicalDest}`,
    );
  }
  if (isWithin(canonicalDest, skillCanonical)) {
    throw new WorkbenchScaffoldError(
      EXIT.REFUSAL,
      `refusing to scaffold inside the installed skill directory: ${canonicalDest}`,
    );
  }
  let stat;
  try {
    stat = lstatSync(resolvedDest);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT')
      return { exists: false, emptyDir: false };
    throw new WorkbenchScaffoldError(
      EXIT.GENERIC,
      `scaffold destination check failed: ${resolvedDest}`,
      {
        cause: error,
      },
    );
  }
  if (stat.isSymbolicLink()) {
    throw new WorkbenchScaffoldError(
      EXIT.REFUSAL,
      `refusing to scaffold at symlink: ${resolvedDest}`,
    );
  }
  if (!stat.isDirectory()) {
    throw new WorkbenchScaffoldError(
      EXIT.REFUSAL,
      `refusing to scaffold at non-directory: ${resolvedDest}`,
    );
  }
  // The deepest existing ancestor must be a directory, otherwise nothing
  // can be created beneath it.
  let ancestor = dirname(canonicalDest);
  for (;;) {
    try {
      const ancestorStat = lstatSync(ancestor);
      if (!ancestorStat.isDirectory()) {
        throw new WorkbenchScaffoldError(
          EXIT.REFUSAL,
          `refusing to scaffold below non-directory: ${ancestor}`,
        );
      }
      break;
    } catch (error) {
      if (error instanceof WorkbenchScaffoldError) throw error;
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw new WorkbenchScaffoldError(
          EXIT.GENERIC,
          `scaffold destination check failed: ${ancestor}`,
          {
            cause: error,
          },
        );
      }
      const parent = dirname(ancestor);
      if (parent === ancestor) break;
      ancestor = parent;
    }
  }
  let entries: string[];
  try {
    entries = readdirSync(resolvedDest);
  } catch (error) {
    throw new WorkbenchScaffoldError(
      EXIT.GENERIC,
      `scaffold destination check failed: ${resolvedDest}`,
      {
        cause: error,
      },
    );
  }
  if (entries.length > 0) {
    throw new WorkbenchScaffoldError(
      EXIT.REFUSAL,
      `refusing to scaffold at nonempty destination: ${resolvedDest}`,
    );
  }
  return { exists: true, emptyDir: true };
}

export function scaffoldWorkbench(options: ScaffoldWorkbenchOptions): ScaffoldWorkbenchResult {
  // 1. Argument/example validation (usage).
  const rawRoot = options.root;
  if (typeof rawRoot !== 'string' || rawRoot.trim() === '') {
    throw new WorkbenchScaffoldError(EXIT.USAGE, 'scaffold requires --root <workspace>');
  }
  const example = options.example;
  if (example !== undefined && !(SCAFFOLD_EXAMPLES as readonly string[]).includes(example)) {
    throw new WorkbenchScaffoldError(
      EXIT.USAGE,
      `unknown example: ${example} (expected one of: ${SCAFFOLD_EXAMPLES.join(', ')})`,
    );
  }

  const skillRoot = resolve(options.skillRoot);
  const resolvedDest = resolve(rawRoot);
  const canonicalDest = canonicalize(resolvedDest);
  const skillCanonical = canonicalize(skillRoot);

  // 2. Destination safety (refusal).
  const initialState = checkDestination(resolvedDest, canonicalDest, skillCanonical);

  // 3. Packaged resource validation (generic failure, resolved paths).
  const scaffoldDir = join(skillRoot, 'assets', 'scaffold');
  const templatesDir = join(skillRoot, 'assets', 'templates');
  for (const rel of REQUIRED_SCAFFOLD_FILES) {
    requireRegularFile(join(scaffoldDir, ...rel.split('/')));
  }
  try {
    validateWorkbenchOutput(templatesDir);
  } catch (error) {
    const message = error instanceof WorkbenchBuildError ? error.message : String(error);
    throw new WorkbenchScaffoldError(EXIT.GENERIC, `scaffold resource invalid: ${message}`, {
      cause: error,
    });
  }
  let exampleDir: string | undefined;
  if (example !== undefined) {
    exampleDir = join(skillRoot, 'assets', 'examples', example);
    for (const rel of REQUIRED_EXAMPLE_FILES[example as (typeof SCAFFOLD_EXAMPLES)[number]]) {
      requireRegularFile(join(exampleDir, ...rel.split('/')));
    }
  }

  // 4. Stage beside the canonical destination parent, then publish.
  const parent = dirname(canonicalDest);
  let staging: string;
  try {
    mkdirSync(parent, { recursive: true });
    staging = mkdtempSync(join(parent, '.workbench-scaffold-'));
  } catch (error) {
    throw new WorkbenchScaffoldError(EXIT.GENERIC, `scaffold staging failed beside: ${parent}`, {
      cause: error,
    });
  }

  let published = false;
  try {
    copyTree(scaffoldDir, join(staging, 'src'));
    copyTree(templatesDir, join(staging, 'public'));
    if (exampleDir !== undefined) {
      copyTree(join(exampleDir, 'project'), join(staging, 'src', 'project'));
    }
    writeScaffoldStamp(staging, scaffoldDir, example ?? null);

    // Recheck absence/emptiness immediately before rename: never remove an
    // entry another actor added after the initial check.
    const state = checkDestination(resolvedDest, canonicalDest, skillCanonical);
    if (state.exists) {
      try {
        rmdirSync(canonicalDest);
      } catch (error) {
        throw new WorkbenchScaffoldError(
          EXIT.GENERIC,
          `scaffold publish failed: destination no longer empty: ${canonicalDest}`,
          { cause: error },
        );
      }
    }
    try {
      renameSync(staging, canonicalDest);
    } catch (error) {
      // Recreate the emptied original directory; never delete a late entry.
      if (state.exists && !existsSync(canonicalDest)) {
        try {
          mkdirSync(canonicalDest);
        } catch {
          // Best effort: the rename error below is authoritative.
        }
      }
      throw new WorkbenchScaffoldError(EXIT.GENERIC, `scaffold publish failed: ${canonicalDest}`, {
        cause: error,
      });
    }
    published = true;
  } finally {
    if (!published) {
      rmSync(staging, { recursive: true, force: true });
    }
  }

  void initialState;
  return {
    root: canonicalDest,
    sourceDir: join(canonicalDest, 'src'),
    publicDir: join(canonicalDest, 'public'),
    needsBuild: example !== undefined,
  };
}
