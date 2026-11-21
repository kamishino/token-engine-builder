import { compileTokens } from '../../shared/build.js';
import { fromCwd } from '../../shared/paths.js';
import { runCommand } from '../command.js';

export async function runBuild(argv: string[] = process.argv.slice(2)): Promise<number> {
  return runCommand('build', argv, async (flags) => {
    const specArg = flags.get('--spec');
    const packageName = flags.has('--package') ? flags.get('--package') || 'tokens' : undefined;
    const result = await compileTokens({
      tokensDir: fromCwd(flags.get('--tokens') ?? 'tokens'),
      outDir: fromCwd(flags.get('--out') ?? 'build'),
      theme: flags.get('--theme') ?? 'light',
      selector: flags.get('--selector') ?? ':root',
      format: (flags.get('--format') ?? 'all') as 'all' | 'css' | 'ts',
      packageName,
      prefix: flags.get('--prefix'),
      profile: flags.get('--profile'),
      force: flags.has('--force'),
      dryRun: flags.has('--dry-run'),
      visualizer: flags.has('--visualizer'),
      specPath: specArg !== undefined ? fromCwd(specArg) : undefined,
      allowUnaudited: flags.has('--allow-unaudited'),
      log: console.log,
    });

    if (result.error && result.code !== 0) {
      console.error(result.error);
    }

    return result.code;
  });
}
