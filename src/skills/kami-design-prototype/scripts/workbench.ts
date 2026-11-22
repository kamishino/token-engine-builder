/**
 * kami-design-prototype command entry: `build`, `export`, `grid`, `scaffold`,
 * `serve`, `status` and `upgrade`.
 *
 * Help/grid/scaffold/serve/export/status/upgrade run with Node alone; `build` of edited
 * workspace sources requires an available Vite 8 toolchain, plus TypeScript
 * for a managed `src/project/` workspace (see references/build-and-tokens.md).
 */
import { parseFlags, type FlagSpec } from '../../../shared/cli-parse.js';
import { EXIT } from '../../../shared/exit-codes.js';
import { closeOnSignal } from '../../../shared/local-server.js';
import { fromCwd, isMainModule, skillRoot } from '../../../shared/paths.js';
import { buildWorkbench, WorkbenchBuildError } from '../../../workbench/workbench-build.js';
import { calculateGrid } from '../../../workbench/workbench-grid.js';
import { exportWorkbenchPreview } from '../../../workbench/workbench-export.js';
import {
  scaffoldWorkbench,
  WorkbenchScaffoldError,
} from '../../../workbench/workbench-scaffold.js';
import { startWorkbenchServer, type WorkbenchSurface } from '../../../workbench/workbench-server.js';
import { readShellStatus, upgradeShell } from '../../../workbench/workbench-shell.js';

export const WORKBENCH_USAGE = [
  'Usage: workbench.mjs <build|export|grid|scaffold|serve|status|upgrade|--help> [options]',
  '',
  'Commands:',
  '  build --root <workspace> [--toolchain <dir>] [--site-plan <file>]',
  '      Compile DTCG tokens and bundle build/workbench.js + build/workbench.css.',
  '      --root defaults to the current directory. The Vite 8 toolchain is',
  '      resolved from --toolchain or the workspace/ancestor node_modules.',
  '      --site-plan supplies the confirmed Markdown website plan whose typed',
  '      json block owns page and journey structure.',
  '      Prints the bound plan path and revision.',
  '  serve --root <workspace> [--surface workbench|preview] [--port <0..65535>]',
  '      Serve the published public/ tree on 127.0.0.1. Preview mode exposes',
  '      only preview.html, the compiled pair and inventoried assets.',
  '  export --root <workspace> --out <empty-directory>',
  '      Write an uploadable static Preview client: index.html and preview.html',
  '      hold the Preview document; only the compiled pair and assets are copied.',
  '  grid --width <number> --columns <integer> --gutter <number>',
  '      Print grid geometry JSON (W = N x C + (N-1) x G).',
  '  status --root <workspace> [--json]',
  '      Read-only. Compare the workspace shell files with the packaged scaffold:',
  '      current, outdated, edited or missing.',
  '  upgrade --root <workspace> [--dry-run] [--adopt]',
  '      Replace outdated shell files and add new ones; never touches project',
  '      files. Refuses when an edited shell file also changed in the package.',
  '      --adopt stamps a workspace scaffolded before stamping existed.',
  '  scaffold --root <workspace> [--example sample-library|booking|electronics-store]',
  '      Copy the editable foundation into <workspace>/src/ and the prebuilt',
  '      served output into <workspace>/public/. --root is required.',
  '',
  'Exit codes: 0 success/help, 2 usage or missing toolchain,',
  '3 unsafe/unowned output, 5 invalid token source, 1 build/runtime failure.',
  '',
].join('\n');

const BUILD_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<workspace>' },
  { flag: '--toolchain', arg: '<dir>' },
  { flag: '--site-plan', arg: '<file>' },
];
const SCAFFOLD_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<workspace>', required: true },
  { flag: '--example', arg: '<name>' },
];
const SERVE_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<workspace>', required: true },
  { flag: '--surface', arg: '<name>', choices: ['workbench', 'preview'] },
  { flag: '--port', arg: '<0..65535>' },
];
const EXPORT_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<workspace>', required: true },
  { flag: '--out', arg: '<empty-directory>', required: true },
];
const STATUS_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<workspace>', required: true },
  { flag: '--json' },
];
const UPGRADE_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<workspace>', required: true },
  { flag: '--dry-run' },
  { flag: '--adopt' },
];
const GRID_FLAGS: readonly FlagSpec[] = [
  { flag: '--width', arg: '<number>', required: true },
  { flag: '--columns', arg: '<integer>', required: true },
  { flag: '--gutter', arg: '<number>', required: true },
];

interface BuildArgs {
  root: string;
  toolchain?: string;
  sitePlan?: string;
}

interface ServeArgs {
  root: string;
  surface: WorkbenchSurface;
  port: number;
}

interface ExportArgs {
  root: string;
  out: string;
}

export async function runWorkbench(argv: string[] = process.argv.slice(2)): Promise<number> {
  const [command, ...rest] = argv;

  if (
    command === undefined ||
    command === '--help' ||
    command === '-h' ||
    argv.includes('--help')
  ) {
    console.log(WORKBENCH_USAGE);
    return EXIT.OK;
  }

  if (command === 'scaffold') {
    let parsed: { root: string; example?: string };
    try {
      const flags = parseFlags(rest, SCAFFOLD_FLAGS, { command: 'scaffold' });
      const example = flags.get('--example');
      parsed = {
        root: flags.get('--root') as string,
        ...(example === undefined ? {} : { example }),
      };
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
      const flags = parseFlags(rest, SERVE_FLAGS, { command: 'serve' });
      const surface = (flags.get('--surface') ?? 'workbench') as WorkbenchSurface;
      const portText = flags.get('--port') ?? '0';
      if (!/^\d+$/.test(portText)) throw new RangeError(`port must be a whole number, got ${portText}`);
      const port = Number(portText);
      if (port > 65535) throw new RangeError(`port out of range: ${portText}`);
      parsed = { root: fromCwd(flags.get('--root') as string), surface, port };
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
    closeOnSignal(server);
    return EXIT.OK;
  }

  if (command === 'export') {
    let parsed: ExportArgs;
    try {
      const flags = parseFlags(rest, EXPORT_FLAGS, { command: 'export' });
      parsed = {
        root: fromCwd(flags.get('--root') as string),
        out: fromCwd(flags.get('--out') as string),
      };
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

  if (command === 'status' || command === 'upgrade') {
    let flags;
    try {
      flags = parseFlags(rest, command === 'status' ? STATUS_FLAGS : UPGRADE_FLAGS, { command });
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    const target = { root: fromCwd(flags.get('--root') as string), skillRoot: skillRoot(import.meta.url) };
    try {
      if (command === 'status') {
        const status = readShellStatus(target);
        if (flags.has('--json')) {
          console.log(JSON.stringify(status, null, 2));
          return EXIT.OK;
        }
        console.log(
          status.stamped
            ? `scaffold revision: ${status.revision} (package ${status.packageRevision})`
            : `scaffold revision: unstamped (package ${status.packageRevision}); run "upgrade --adopt" to stamp it`,
        );
        if (status.example !== null) console.log(`example: ${status.example}`);
        const states = ['current', 'outdated', 'edited', 'different', 'missing'] as const;
        console.log(
          states
            .map((state) => `${status.files.filter((file) => file.state === state).length} ${state}`)
            .join(', '),
        );
        for (const file of status.files) {
          if (file.state !== 'current') console.log(`  ${file.state}: src/${file.path}`);
        }
        return EXIT.OK;
      }
      const result = upgradeShell({
        ...target,
        dryRun: flags.has('--dry-run'),
        adopt: flags.has('--adopt'),
      });
      const verb = result.dryRun ? 'would be' : 'were';
      if (result.adopted) {
        const matching = result.status.files.filter((file) => file.state === 'current').length;
        console.log(`${matching} matching shell file(s) ${verb} stamped; no file changed`);
        for (const file of result.status.files) {
          if (file.state !== 'current') console.log(`  not stamped (${file.state}): src/${file.path}`);
        }
        return EXIT.OK;
      }
      console.log(
        `${result.replaced.length} shell file(s) ${verb} replaced, ${result.added.length} added, ${result.kept.length} edited file(s) kept`,
      );
      for (const path of result.replaced) console.log(`  replaced: src/${path}`);
      for (const path of result.added) console.log(`  added: src/${path}`);
      for (const path of result.kept) console.log(`  kept (edited): src/${path}`);
      if (!result.dryRun && result.replaced.length + result.added.length > 0) {
        console.log('Rebuild before reviewing public/.');
      }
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
      const flags = parseFlags(rest, GRID_FLAGS, { command: 'grid' });
      const numericArg = (flag: string): number => {
        const parsed = Number(flags.get(flag));
        if (!Number.isFinite(parsed)) throw new RangeError(`Invalid ${flag}`);
        return parsed;
      };
      console.log(
        JSON.stringify(
          calculateGrid(
            numericArg('--width'),
            numericArg('--columns'),
            numericArg('--gutter'),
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
      const flags = parseFlags(rest, BUILD_FLAGS, { command: 'build' });
      const toolchain = flags.get('--toolchain');
      const sitePlan = flags.get('--site-plan');
      args = {
        root: fromCwd(flags.get('--root') ?? '.'),
        ...(toolchain === undefined ? {} : { toolchain }),
        ...(sitePlan === undefined ? {} : { sitePlan: fromCwd(sitePlan) }),
      };
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    try {
      const result = await buildWorkbench({ ...args });
      console.log(`workbench built with Vite ${result.viteVersion} → ${result.root}/public`);
      if (result.sitePlan !== undefined) {
        console.log(`bound site plan: ${result.sitePlan.path} (plan ${result.sitePlan.planRevision})`);
      }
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
