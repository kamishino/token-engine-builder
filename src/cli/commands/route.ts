import { fromCwd, resolveSkillPathPlaceholders } from '../../shared/paths.js';
import { routeProject, type RouteProjectResult } from '../../shared/route.js';
import type { SystemPaths } from '../../shared/system-state.js';
import { CLI_URL, runCommand } from '../command.js';
import { scaffoldFiles } from './scaffold.js';

/** Render a route diagnosis to stdout; shared by `route` and the greenfield `init` path. */
export function renderRoute(result: RouteProjectResult, options: { asJson: boolean }): number {
  if (options.asJson) {
    console.log(
      JSON.stringify(
        {
          state: result.state,
          nextActions: result.nextActions.map((action) =>
            action.command === undefined
              ? action
              : { ...action, command: resolveSkillPathPlaceholders(action.command, CLI_URL) },
          ),
          summary: result.summary,
        },
        null,
        2,
      ),
    );
    return result.code;
  }

  const s = result.state;
  console.log(
    `state: spec=${s.spec.status} tokens=${s.tokens.status} audit=${s.auditStamp} build=${s.build.status} context=${s.context.maturity} runtime=${s.context.runtime} pkg=${s.context.packageManager}`,
  );
  if (result.nextActions.length === 0) {
    console.log(
      'next: none — the design system is healthy; run token-engine diagnose for a full review',
    );
    return result.code;
  }

  let unresolved = false;
  for (const action of result.nextActions.slice(0, 3)) {
    const command =
      action.command === undefined
        ? undefined
        : resolveSkillPathPlaceholders(action.command, CLI_URL);
    unresolved ||= command?.includes('-root>') ?? false;
    const suffix = command === undefined ? '' : ` — ${command}`;
    console.log(`next: ${action.skill}${suffix}`);
    console.log(`why:  ${action.reason}`);
  }
  if (unresolved) {
    console.log(
      'note: replace any <...-root> placeholder in the command with the installed folder of that skill before running it.',
    );
  }
  return result.code;
}

export function runRoute(argv: string[] = process.argv.slice(2)): number {
  return runCommand('route', argv, (flags) => {
    const root = fromCwd(flags.get('--root') ?? '.');
    if (flags.has('--scaffold')) {
      return scaffoldFiles(flags, root);
    }
    const paths: Partial<SystemPaths> = {};
    for (const key of ['spec', 'tokens', 'build'] as const) {
      const value = flags.get(`--${key}`);
      if (value !== undefined) paths[key] = fromCwd(value);
    }
    return renderRoute(routeProject({ root, paths }), { asJson: flags.has('--json') });
  });
}
