/**
 * kami-design-guide command entry: explicit `serve` for the read-only
 * workspace explorer. Ordinary guide routing never runs this.
 */
import { parseFlags, type FlagSpec } from '../../../shared/cli-parse.js';
import { EXIT } from '../../../shared/exit-codes.js';
import { closeOnSignal } from '../../../shared/local-server.js';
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

const SERVE_FLAGS: readonly FlagSpec[] = [
  { flag: '--workspace', arg: '<hub>', required: true },
];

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

  let workspace: string;
  try {
    const parsed = parseFlags(rest, SERVE_FLAGS, { command: 'serve' });
    workspace = fromCwd(parsed.get('--workspace') as string);
  } catch (error) {
    console.error(error instanceof RangeError ? error.message : String(error));
    return EXIT.USAGE;
  }

  let server: WorkspaceExplorerServer;
  try {
    server = await startWorkspaceExplorer({
      workspace,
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
  closeOnSignal(server);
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
