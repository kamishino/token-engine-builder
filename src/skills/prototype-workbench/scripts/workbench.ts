/**
 * prototype-workbench command entry: `build` and `grid`.
 *
 * Help/grid run with Node alone; `build` of edited workspace sources
 * requires an available Vite 8 toolchain (see references/build-and-tokens.md).
 */
import { EXIT } from '../../../shared/exit-codes.js';
import { fromCwd, getArg, hasFlag, isMainModule } from '../../../shared/paths.js';
import { calculateGrid } from '../../../shared/workbench-grid.js';
import { WorkbenchBuildError, buildWorkbench } from '../../../shared/workbench-build.js';

export const WORKBENCH_USAGE = [
  'Usage: workbench.mjs <build|grid|--help> [options]',
  '',
  'Commands:',
  '  build --root <workspace> [--toolchain <dir>]',
  '      Compile DTCG tokens and bundle build/workbench.js + build/workbench.css.',
  '      --root defaults to the current directory. The Vite 8 toolchain is',
  '      resolved from --toolchain or the workspace/ancestor node_modules.',
  '  grid --width <number> --columns <integer> --gutter <number>',
  '      Print grid geometry JSON (W = N x C + (N-1) x G).',
  '',
  'Exit codes: 0 success/help, 2 usage or missing toolchain,',
  '3 unsafe/unowned output, 5 invalid token source, 1 build/runtime failure.',
  '',
].join('\n');

function numericArg(args: string[], flag: string): number {
  const raw = getArg(args, flag);
  if (raw === undefined) throw new RangeError(`Missing ${flag}`);
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) throw new RangeError(`Invalid ${flag}`);
  return parsed;
}

export async function runWorkbench(argv: string[] = process.argv.slice(2)): Promise<number> {
  const [command, ...rest] = argv;

  if (command === undefined || command === '--help' || command === '-h' || hasFlag(argv, '--help')) {
    console.log(WORKBENCH_USAGE);
    return EXIT.OK;
  }

  if (command === 'grid') {
    try {
      console.log(
        JSON.stringify(
          calculateGrid(numericArg(rest, '--width'), numericArg(rest, '--columns'), numericArg(rest, '--gutter')),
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
    const root = fromCwd(getArg(rest, '--root', '.'));
    const toolchain = getArg(rest, '--toolchain');
    try {
      const result = await buildWorkbench({ root, ...(toolchain !== undefined ? { toolchain } : {}) });
      console.log(`workbench built with Vite ${result.viteVersion} → ${result.root}/build`);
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

if (isMainModule(import.meta.url, 'workbench.mjs', 'workbench.ts')) {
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
