/**
 * route — Core design system state detection and diagnosis.
 */
import { diagnoseDesignSystem, type NextAction } from './diagnose.js';
import { EXIT, type ExitCode } from './exit-codes.js';
import { resolveSystemPaths } from './system-state.js';
import type { SystemState } from './system-state.js';

export interface RouteProjectOptions {
  root: string;
}

export interface RouteProjectResult {
  code: ExitCode;
  state: SystemState;
  nextActions: NextAction[];
  summary: { errors: number; warnings: number; infos: number };
}

export function routeProject(opts: RouteProjectOptions): RouteProjectResult {
  const diagnosis = diagnoseDesignSystem(opts.root, resolveSystemPaths(opts.root));
  const errors = diagnosis.findings.filter((f) => f.severity === 'error').length;
  const warnings = diagnosis.findings.filter((f) => f.severity === 'warning').length;
  const infos = diagnosis.findings.filter((f) => f.severity === 'info').length;
  return {
    code: EXIT.OK,
    state: diagnosis.state,
    nextActions: diagnosis.nextActions,
    summary: { errors, warnings, infos },
  };
}
