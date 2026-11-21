import { EXIT } from '../../shared/exit-codes.js';
import { exportFigmaVariables, importFigmaVariables } from '../../shared/figma.js';
import { fromCwd } from '../../shared/paths.js';
import { runCommand } from '../command.js';

export function runFigma(argv: string[] = process.argv.slice(2)): number {
  return runCommand('figma', argv, (flags) => {
    const force = flags.has('--force');
    const toFigmaArg = flags.get('--to-figma');
    const fromFigmaArg = flags.get('--from-figma');
    const outArg =
      flags.get('--out') ?? (toFigmaArg !== undefined ? 'figma-variables.json' : 'tokens');

    if (toFigmaArg === undefined && fromFigmaArg === undefined) {
      console.error(
        'specify either --to-figma <tokens-dir> or --from-figma <figma-variables.json>',
      );
      return EXIT.USAGE;
    }

    if (toFigmaArg !== undefined) {
      const result = exportFigmaVariables({
        tokensDir: fromCwd(toFigmaArg),
        outFile: fromCwd(outArg),
        outLabel: outArg,
        log: console.log,
      });
      if (result.error) console.error(result.error);
      return result.code;
    }

    const result = importFigmaVariables({
      figmaPath: fromCwd(fromFigmaArg as string),
      outTokensDir: fromCwd(outArg),
      outLabel: outArg,
      projectRoot: process.cwd(),
      force,
      log: console.log,
    });
    if (result.error) console.error(result.error);
    return result.code;
  });
}
