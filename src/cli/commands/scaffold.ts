import type { ParsedFlags } from '../../shared/cli-parse.js';
import { fromCwd } from '../../shared/paths.js';
import { scaffoldConfigs } from '../../shared/scaffold.js';
import { runCommand } from '../command.js';

/** Shared by `scaffold` and `route --scaffold`: write the companion files and report each in order. */
export function scaffoldFiles(flags: ParsedFlags, root: string): number {
  const result = scaffoldConfigs({
    root,
    formatter: flags.get('--formatter') as 'prettier' | 'biome' | 'none' | undefined,
    linter: flags.get('--linter') as 'stylelint' | 'eslint' | 'none' | undefined,
    css: flags.get('--css') as 'native' | 'tailwind' | undefined,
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
}

export function runScaffold(argv: string[] = process.argv.slice(2)): number {
  return runCommand('scaffold', argv, (flags) =>
    scaffoldFiles(flags, fromCwd(flags.get('--root') ?? '.')),
  );
}
