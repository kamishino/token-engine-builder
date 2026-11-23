import { isAbsolute, relative, sep } from 'node:path';
import { UsageError } from '../../shared/cli-parse.js';
import { fromCwd } from '../../shared/paths.js';
import { scaffoldConfigs } from '../../shared/scaffold.js';
import { runCommand } from '../command.js';

/** A cwd-relative flag value as a project-relative posix path, as the config templates need it. */
function projectPath(root: string, value: string, flag: string): string {
  const rel = relative(root, fromCwd(value));
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) {
    throw new UsageError(`${flag} must name a directory inside the project root`);
  }
  return rel.split(sep).join('/');
}

export function runScaffold(argv: string[] = process.argv.slice(2)): number {
  return runCommand('scaffold', argv, (flags) => {
    const root = fromCwd(flags.get('--root') ?? '.');
    const stylesRoot = flags.get('--styles-root');
    const outDir = flags.get('--out');
    const result = scaffoldConfigs({
      root,
      formatter: flags.get('--formatter') as 'prettier' | 'biome' | 'none' | undefined,
      linter: flags.get('--linter') as 'stylelint' | 'none' | undefined,
      css: flags.get('--css') as 'sass' | 'css' | 'tailwind' | undefined,
      transformer: flags.get('--transformer') as 'postcss' | 'none' | undefined,
      stylesRoot:
        stylesRoot === undefined ? undefined : projectPath(root, stylesRoot, '--styles-root'),
      outDir: outDir === undefined ? undefined : projectPath(root, outDir, '--out'),
      force: flags.has('--force'),
      dryRun: flags.has('--dry-run'),
    });
    for (const file of result.files) {
      if (file.status === 'planned') {
        console.log(`would scaffold ${file.path}`);
      } else if (file.status === 'written') {
        console.log(`scaffolded: ${file.path}`);
      } else {
        console.error(`file exists: ${file.path} (pass --force to overwrite)`);
      }
    }
    return result.code;
  });
}
