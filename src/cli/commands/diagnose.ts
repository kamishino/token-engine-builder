import { diagnoseDesignSystem } from '../../shared/diagnose.js';
import { fromCwd, resolveSkillPathPlaceholders } from '../../shared/paths.js';
import { resolveSystemPaths, type SystemPaths } from '../../shared/system-state.js';
import { CLI_URL, runCommand } from '../command.js';

export function runDiagnose(argv: string[] = process.argv.slice(2)): number {
  return runCommand('diagnose', argv, (flags) => {
    const root = fromCwd(flags.get('--root') ?? '.');
    const specArg = flags.get('--spec');
    const tokensArg = flags.get('--tokens');
    const buildArg = flags.get('--build');

    const overrides: Partial<SystemPaths> = {
      ...(specArg !== undefined ? { spec: fromCwd(specArg) } : {}),
      ...(tokensArg !== undefined ? { tokens: fromCwd(tokensArg) } : {}),
      ...(buildArg !== undefined ? { build: fromCwd(buildArg) } : {}),
    };

    const paths = resolveSystemPaths(root, overrides);
    const diagnosis = diagnoseDesignSystem(root, paths);
    const nextActions = diagnosis.nextActions.map((action) =>
      action.command === undefined
        ? action
        : { ...action, command: resolveSkillPathPlaceholders(action.command, CLI_URL) },
    );
    console.log(JSON.stringify({ ...diagnosis, nextActions }, null, 2));
    return 0;
  });
}
