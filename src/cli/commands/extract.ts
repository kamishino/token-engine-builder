import { extractSpec } from '../../shared/extract.js';
import { fromCwd } from '../../shared/paths.js';
import { runCommand } from '../command.js';

export async function runExtract(argv: string[] = process.argv.slice(2)): Promise<number> {
  return runCommand('extract', argv, async (flags) => {
    const urlArg = flags.get('--url');
    const htmlArg = flags.get('--html');
    const outBaselineArg = flags.get('--out-baseline');
    const result = await extractSpec({
      rootDir: fromCwd(flags.get('--root') ?? '.'),
      ...(urlArg === undefined ? {} : { url: urlArg }),
      ...(htmlArg === undefined ? {} : { htmlPath: fromCwd(htmlArg) }),
      outPath: fromCwd(flags.get('--out') ?? 'tokens.config.json'),
      auditBaseline: flags.has('--audit-baseline'),
      ...(outBaselineArg === undefined ? {} : { baselineOutPath: fromCwd(outBaselineArg) }),
      force: flags.has('--force'),
      dryRun: flags.has('--dry-run'),
      log: console.log,
    });

    if (result.error && result.code !== 0) {
      console.error(result.error);
    }

    return result.code;
  });
}
