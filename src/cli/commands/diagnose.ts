import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { renderDiagnosisReport } from '../../shared/diagnose-report.js';
import { diagnoseDesignSystem } from '../../shared/diagnose.js';
import { EXIT } from '../../shared/exit-codes.js';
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

    const reportArg = flags.get('--report');
    const reportPath = reportArg === undefined ? undefined : fromCwd(reportArg);
    if (reportPath !== undefined && existsSync(reportPath) && !flags.has('--force')) {
      console.error(`report exists: ${reportPath} (pass --force to overwrite)`);
      return EXIT.REFUSAL;
    }

    const paths = resolveSystemPaths(root, overrides);
    const diagnosis = diagnoseDesignSystem(root, paths);
    const nextActions = diagnosis.nextActions.map((action) =>
      action.command === undefined
        ? action
        : { ...action, command: resolveSkillPathPlaceholders(action.command, CLI_URL) },
    );
    if (reportPath !== undefined) {
      mkdirSync(dirname(reportPath), { recursive: true });
      writeFileSync(
        reportPath,
        renderDiagnosisReport(
          { ...diagnosis, nextActions },
          { project: basename(root), timestamp: new Date().toISOString() },
        ),
        'utf8',
      );
      console.error(`report written: ${reportPath}`);
    }
    console.log(JSON.stringify({ ...diagnosis, nextActions }, null, 2));
    return 0;
  });
}
