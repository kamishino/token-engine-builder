/**
 * kami-design-guide command entry: explicit `serve` for the read-only
 * workspace explorer. Ordinary guide routing never runs this.
 */
import { EXIT } from '../../../shared/exit-codes.js';
import { fromCwd, isMainModule, skillRoot } from '../../../shared/paths.js';
import { WorkspaceExplorerError } from './lib/errors.js';
import { startWorkspaceExplorer, type WorkspaceExplorerServer } from './lib/workspace-server.js';

export const WORKSPACE_VIEW_USAGE = [
  'Usage: workspace-view.mjs serve --workspace <hub> [--help]',
  '',
  'Commands:',
  '  serve --workspace <hub>',
  '      Serve a read-only local explorer of the workspace index and the five',
  '      skill handoffs. --workspace is the hub directory containing',
  '      workspace.md. No artifact bodies are served and nothing is written.',
  '',
  'Exit codes: 0 success/help, 2 usage, 3 unsafe root, 5 invalid workspace,',
  '1 missing packaged resources or runtime failure.',
  '',
].join('\n');

interface ServeArgs {
  workspace: string;
}

/** Strict flag scan: known once, separate or `=` value, no positionals. */
function parseServeArgs(args: string[]): ServeArgs {
  const values = new Map<string, string>();
  for (let index = 0; index < args.length; index++) {
    const arg = args[index] ?? '';
    const eq = arg.indexOf('=');
    const flag = eq === -1 ? arg : arg.slice(0, eq);
    if (flag !== '--workspace') throw new RangeError(`unknown option: ${arg}`);
    if (values.has(flag)) throw new RangeError(`duplicate option: ${flag}`);
    let value: string;
    if (eq !== -1) {
      value = arg.slice(eq + 1);
    } else {
      const next = args[index + 1];
      if (next === undefined || next.startsWith('-')) {
        throw new RangeError(`missing value for ${flag}`);
      }
      value = next;
      index++;
    }
    if (value === '') throw new RangeError(`missing value for ${flag}`);
    values.set(flag, value);
  }
  const workspace = values.get('--workspace');
  if (workspace === undefined) throw new RangeError('serve requires --workspace <hub>');
  return { workspace: fromCwd(workspace) };
}

export async function runWorkspaceView(argv: string[] = process.argv.slice(2)): Promise<number> {
  const [command, ...rest] = argv;

  if (
    command === undefined ||
    command === '--help' ||
    command === '-h' ||
    argv.includes('--help')
  ) {
    console.log(WORKSPACE_VIEW_USAGE);
    return EXIT.OK;
  }

  if (command !== 'serve') {
    console.error(`unknown command: ${command}\n${WORKSPACE_VIEW_USAGE}`);
    return EXIT.USAGE;
  }

  let args: ServeArgs;
  try {
    args = parseServeArgs(rest);
  } catch (error) {
    console.error(error instanceof RangeError ? error.message : String(error));
    return EXIT.USAGE;
  }

  let server: WorkspaceExplorerServer;
  try {
    server = await startWorkspaceExplorer({
      workspace: args.workspace,
      skillRoot: skillRoot(import.meta.url),
    });
  } catch (error) {
    if (error instanceof WorkspaceExplorerError) {
      console.error(error.message);
      return error.code;
    }
    console.error(error instanceof Error ? error.message : String(error));
    return EXIT.GENERIC;
  }

  console.log(`workspace explorer live at ${server.url}`);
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

if (isMainModule(import.meta.url)) {
  runWorkspaceView().then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = EXIT.GENERIC;
    },
  );
}
