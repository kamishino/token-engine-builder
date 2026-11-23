import { checkEngine, installEngine } from '../../shared/engine-install.js';
import { EXIT } from '../../shared/exit-codes.js';
import { fromCwd, skillRoot } from '../../shared/paths.js';
import { ENGINE_VERSION } from '../../shared/version.js';
import { CLI_URL, runCommand } from '../command.js';

export function runInstall(argv: string[] = process.argv.slice(2)): number {
  return runCommand('install', argv, (flags) => {
    const options = {
      root: fromCwd(flags.get('--root') ?? '.'),
      sourceRoot: skillRoot(CLI_URL),
      version: ENGINE_VERSION,
    };
    const asJson = flags.has('--json');

    if (flags.has('--check')) {
      const status = checkEngine(options);
      if (asJson) {
        console.log(JSON.stringify(status, null, 2));
      } else {
        const installed =
          status.state === 'missing' ? 'none' : (status.installedVersion ?? 'unstamped');
        console.log(
          `engine: ${status.state} (installed ${installed}, package ${status.packageVersion})`,
        );
        console.log(`path: ${status.path}`);
      }
      return EXIT.OK;
    }

    const result = installEngine({
      ...options,
      upgrade: flags.has('--upgrade'),
      dryRun: flags.has('--dry-run'),
    });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
      return result.code;
    }
    if (result.error !== undefined) {
      console.error(result.error);
      return result.code;
    }
    const verb = flags.has('--dry-run') ? 'would be ' : '';
    if (result.action === 'none') {
      console.log(
        `engine already current (${result.status.packageVersion}): ${result.status.path}`,
      );
    } else if (result.action === 'installed') {
      console.log(
        `engine ${verb}installed (${result.status.packageVersion}): ${result.status.path}`,
      );
    } else {
      console.log(
        `engine ${verb}upgraded (${result.status.installedVersion ?? 'unstamped'} -> ${result.status.packageVersion}): ${result.status.path}`,
      );
    }
    return result.code;
  });
}
