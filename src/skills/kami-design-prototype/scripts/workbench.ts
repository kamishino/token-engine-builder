/**
 * kami-design-prototype command entry: `build`, `export`, `grid`, `scaffold`
 * and `serve`.
 *
 * Help/grid/scaffold/serve/export run with Node alone; `build` of edited
 * workspace sources requires an available Vite 8 toolchain, plus TypeScript
 * for a managed `src/project/` workspace (see references/build-and-tokens.md).
 */
import { EXIT } from '../../../shared/exit-codes.js';
import { fromCwd, getArg, hasFlag, isMainModule, skillRoot } from '../../../shared/paths.js';
import { buildWorkbench, WorkbenchBuildError } from '../../../workbench/workbench-build.js';
import { calculateGrid } from '../../../workbench/workbench-grid.js';
import { exportWorkbenchPreview } from '../../../workbench/workbench-export.js';
import {
  scaffoldWorkbench,
  WorkbenchScaffoldError,
} from '../../../workbench/workbench-scaffold.js';
import { startWorkbenchServer, type WorkbenchSurface } from '../../../workbench/workbench-server.js';

export const WORKBENCH_USAGE = [
  'Usage: workbench.mjs <build|export|grid|scaffold|serve|--help> [options]',
  '',
  'Commands:',
  '  build --root <workspace> [--toolchain <dir>] [--site-plan <file>]',
  '      Compile DTCG tokens and bundle build/workbench.js + build/workbench.css.',
  '      --root defaults to the current directory. The Vite 8 toolchain is',
  '      resolved from --toolchain or the workspace/ancestor node_modules.',
  '      --site-plan supplies the confirmed Markdown website plan whose typed',
  '      json block owns page and journey structure.',
  '  serve --root <workspace> [--surface workbench|preview] [--port <0..65535>]',
  '      Serve the published public/ tree on 127.0.0.1. Preview mode exposes',
  '      only preview.html, the compiled pair and inventoried assets.',
  '  export --root <workspace> --out <empty-directory>',
  '      Write an uploadable static Preview client: index.html and preview.html',
  '      hold the Preview document; only the compiled pair and assets are copied.',
  '  grid --width <number> --columns <integer> --gutter <number>',
  '      Print grid geometry JSON (W = N x C + (N-1) x G).',
  '  scaffold --root <workspace> [--example sample-library|booking|electronics-store]',
  '      Copy the editable foundation into <workspace>/src/ and the prebuilt',
  '      served output into <workspace>/public/. --root is required.',
  '',
  'Exit codes: 0 success/help, 2 usage or missing toolchain,',
  '3 unsafe/unowned output, 5 invalid token source, 1 build/runtime failure.',
  '',
].join('\n');

interface BuildArgs {
  root: string;
  toolchain?: string;
  sitePlan?: string;
}

/** Strict build flags: known once, value or `--flag=value`, no positionals. */
function parseBuildArgs(args: string[]): BuildArgs {
  const valued = new Set(['--root', '--toolchain', '--site-plan']);
  const seen = new Set<string>();
  const values = new Map<string, string>();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    const eq = arg.indexOf('=');
    const flag = eq === -1 ? arg : arg.slice(0, eq);
    if (!valued.has(flag)) throw new RangeError(`unknown option: ${arg}`);
    if (seen.has(flag)) throw new RangeError(`duplicate option: ${flag}`);
    seen.add(flag);
    let value: string;
    if (eq !== -1) {
      value = arg.slice(eq + 1);
    } else {
      value = args[i + 1] ?? '';
      if (value === '' || value.startsWith('-')) {
        throw new RangeError(`missing value for ${flag}`);
      }
      i++;
    }
    if (value === '') throw new RangeError(`missing value for ${flag}`);
    values.set(flag, value);
  }
  const rootArg = values.get('--root');
  const toolchainArg = values.get('--toolchain');
  const sitePlanArg = values.get('--site-plan');
  return {
    root: fromCwd(rootArg ?? '.'),
    ...(toolchainArg === undefined ? {} : { toolchain: toolchainArg }),
    ...(sitePlanArg === undefined ? {} : { sitePlan: fromCwd(sitePlanArg) }),
  };
}

/**
 * Parse scaffold flags from raw argv. `getArg` silently falls back when a
 * flag has no value, so valueless/missing flags are detected by scanning
 * argv directly; unknown flags and positionals are usage errors.
 */
function parseScaffoldArgs(args: string[]): { root: string; example?: string } {
  let root: string | undefined;
  let example: string | undefined;
  const seen = new Set<string>();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    const eq = arg.indexOf('=');
    const flag = eq === -1 ? arg : arg.slice(0, eq);
    if (flag !== '--root' && flag !== '--example') {
      throw new RangeError(`unknown option: ${arg}`);
    }
    if (seen.has(flag)) throw new RangeError(`duplicate option: ${flag}`);
    seen.add(flag);
    let value: string;
    if (eq !== -1) {
      value = arg.slice(eq + 1);
    } else {
      const next = args[i + 1];
      if (next === undefined || next.startsWith('-')) {
        throw new RangeError(`missing value for ${flag}`);
      }
      value = next;
      i++;
    }
    if (value === '') throw new RangeError(`missing value for ${flag}`);
    if (flag === '--root') root = value;
    else example = value;
  }
  if (root === undefined) throw new RangeError('scaffold requires --root <workspace>');
  return example === undefined ? { root } : { root, example };
}

/** Strict flag scan shared by the serve/export commands. */
function parseStrictFlags(
  args: string[],
  valued: readonly string[],
  required: readonly string[],
): Map<string, string> {
  const allowed = new Set(valued);
  const values = new Map<string, string>();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    const eq = arg.indexOf('=');
    const flag = eq === -1 ? arg : arg.slice(0, eq);
    if (!allowed.has(flag)) throw new RangeError(`unknown argument: ${arg}`);
    if (values.has(flag)) throw new RangeError(`duplicate option: ${flag}`);
    let value: string;
    if (eq !== -1) {
      value = arg.slice(eq + 1);
    } else {
      const next = args[i + 1];
      if (next === undefined || next.startsWith('-')) {
        throw new RangeError(`missing value for ${flag}`);
      }
      value = next;
      i++;
    }
    if (value === '') throw new RangeError(`missing value for ${flag}`);
    values.set(flag, value);
  }
  for (const flag of required) {
    if (!values.has(flag)) throw new RangeError(`${flag} is required`);
  }
  return values;
}

function flagValue(values: Map<string, string>, flag: string): string {
  const value = values.get(flag);
  if (value === undefined) throw new RangeError(`${flag} is required`);
  return value;
}

interface ServeArgs {
  root: string;
  surface: WorkbenchSurface;
  port: number;
}

function parseServeArgs(args: string[]): ServeArgs {
  const values = parseStrictFlags(args, ['--root', '--surface', '--port'], ['--root']);
  const surface = values.get('--surface') ?? 'workbench';
  if (surface !== 'workbench' && surface !== 'preview') {
    throw new RangeError(`surface must be "workbench" or "preview", got ${JSON.stringify(surface)}`);
  }
  const portText = values.get('--port') ?? '0';
  if (!/^\d+$/.test(portText)) throw new RangeError(`port must be a whole number, got ${portText}`);
  const port = Number(portText);
  if (port > 65535) throw new RangeError(`port out of range: ${portText}`);
  return { root: fromCwd(flagValue(values, '--root')), surface, port };
}

interface ExportArgs {
  root: string;
  out: string;
}

function parseExportArgs(args: string[]): ExportArgs {
  const values = parseStrictFlags(args, ['--root', '--out'], ['--root', '--out']);
  return { root: fromCwd(flagValue(values, '--root')), out: fromCwd(flagValue(values, '--out')) };
}

function numericArg(args: string[], flag: string): number {
  const raw = getArg(args, flag);
  if (raw === undefined) throw new RangeError(`Missing ${flag}`);
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) throw new RangeError(`Invalid ${flag}`);
  return parsed;
}

export async function runWorkbench(argv: string[] = process.argv.slice(2)): Promise<number> {
  const [command, ...rest] = argv;

  if (
    command === undefined ||
    command === '--help' ||
    command === '-h' ||
    hasFlag(argv, '--help')
  ) {
    console.log(WORKBENCH_USAGE);
    return EXIT.OK;
  }

  if (command === 'scaffold') {
    let parsed: { root: string; example?: string };
    try {
      parsed = parseScaffoldArgs(rest);
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    try {
      const result = scaffoldWorkbench({
        root: fromCwd(parsed.root),
        skillRoot: skillRoot(import.meta.url),
        ...(parsed.example !== undefined ? { example: parsed.example } : {}),
      });
      console.log(
        `scaffolded workbench -> ${result.root} (src/ authored inputs, public/ prebuilt preview)`,
      );
      if (result.needsBuild) {
        console.log('Example sources applied; run build before reviewing public/.');
      }
      return EXIT.OK;
    } catch (error) {
      if (error instanceof WorkbenchScaffoldError) {
        console.error(error.message);
        return error.code;
      }
      console.error(error instanceof Error ? error.message : String(error));
      return EXIT.GENERIC;
    }
  }

  if (command === 'serve') {
    let parsed: ServeArgs;
    try {
      parsed = parseServeArgs(rest);
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    let server: Awaited<ReturnType<typeof startWorkbenchServer>>;
    try {
      server = await startWorkbenchServer(parsed);
    } catch (error) {
      if (error instanceof WorkbenchBuildError) {
        console.error(error.message);
        return error.code;
      }
      console.error(error instanceof Error ? error.message : String(error));
      return error instanceof RangeError ? EXIT.USAGE : EXIT.GENERIC;
    }
    console.log(`workbench ${parsed.surface} live at ${server.url}`);
    const stop = (code: number): void => {
      void server.close().then(
        () => {
          process.exitCode = code;
        },
        () => {
          process.exitCode = EXIT.GENERIC;
        },
      );
    };
    process.once('SIGINT', () => stop(EXIT.OK));
    process.once('SIGTERM', () => stop(EXIT.OK));
    return EXIT.OK;
  }

  if (command === 'export') {
    let parsed: ExportArgs;
    try {
      parsed = parseExportArgs(rest);
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    try {
      const result = exportWorkbenchPreview({
        root: parsed.root,
        out: parsed.out,
        skillRoot: skillRoot(import.meta.url),
      });
      console.log(
        `workbench client exported -> ${result.outDir} (${result.files.length} files; index.html is Preview)`,
      );
      return EXIT.OK;
    } catch (error) {
      if (error instanceof WorkbenchBuildError) {
        console.error(error.message);
        return error.code;
      }
      console.error(error instanceof Error ? error.message : String(error));
      return EXIT.GENERIC;
    }
  }

  if (command === 'grid') {
    try {
      console.log(
        JSON.stringify(
          calculateGrid(
            numericArg(rest, '--width'),
            numericArg(rest, '--columns'),
            numericArg(rest, '--gutter'),
          ),
          null,
          2,
        ),
      );
      return EXIT.OK;
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
  }

  if (command === 'build') {
    let args: BuildArgs;
    try {
      args = parseBuildArgs(rest);
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    try {
      const result = await buildWorkbench({ ...args });
      console.log(`workbench built with Vite ${result.viteVersion} → ${result.root}/public`);
      return EXIT.OK;
    } catch (error) {
      if (error instanceof WorkbenchBuildError) {
        console.error(error.message);
        return error.code;
      }
      console.error(error instanceof Error ? error.message : String(error));
      return EXIT.GENERIC;
    }
  }

  console.error(`unknown command: ${command}\n${WORKBENCH_USAGE}`);
  return EXIT.USAGE;
}

if (isMainModule(import.meta.url)) {
  runWorkbench().then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = EXIT.GENERIC;
    },
  );
}
