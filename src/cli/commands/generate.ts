import { DEFAULT_MIN_RATIO } from '../../shared/audit-policy.js';
import { generateTokens } from '../../shared/generate.js';
import { fromCwd } from '../../shared/paths.js';
import { runCommand } from '../command.js';

export function runGenerate(argv: string[] = process.argv.slice(2)): number {
  return runCommand('generate', argv, (flags) => {
    const specPath = fromCwd(flags.get('--spec') ?? 'tokens.config.json');
    const outDir = fromCwd(flags.get('--out') ?? 'tokens');
    const dryRun = flags.has('--dry-run');

    const result = generateTokens({
      specPath,
      outDir,
      dryRun,
      log: console.log,
    });

    if (result.error) {
      console.error(result.error);
      return result.code;
    }

    if (!dryRun) {
      const tokensOut = flags.get('--out') ?? 'tokens';
      console.log(
        `next: token-engine audit --tokens ${tokensOut} --min-ratio ${DEFAULT_MIN_RATIO}`,
      );
    }

    return result.code;
  });
}
