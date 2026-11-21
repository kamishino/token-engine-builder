import { extractSpec } from '../../shared/extract.js';
import { fromCwd } from '../../shared/paths.js';
import { routeProject } from '../../shared/route.js';
import { detectCodebaseContext } from '../../shared/system-state.js';
import { runCommand } from '../command.js';
import { renderRoute } from './route.js';

export async function runInit(argv: string[] = process.argv.slice(2)): Promise<number> {
  return runCommand('init', argv, async (flags) => {
    const root = fromCwd(flags.get('--root') ?? '.');
    const context = detectCodebaseContext(root);
    console.log(
      `codebase context: maturity=${context.maturity} runtime=${context.runtime} pkg=${context.packageManager}`,
    );
    if (context.maturity === 'brownfield') {
      const specArg = flags.get('--spec') ?? 'tokens.config.json';
      console.log(`existing styling detected; extracting candidate ${specArg}...`);
      const result = await extractSpec({
        rootDir: root,
        outPath: fromCwd(specArg),
        force: flags.has('--force'),
        dryRun: flags.has('--dry-run'),
        log: console.log,
      });
      if (result.error && result.code !== 0) {
        console.error(result.error);
      }
      return result.code;
    }
    return renderRoute(routeProject({ root }), { asJson: flags.has('--json') });
  });
}
