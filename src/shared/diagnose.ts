import { planNextActions } from './diagnose-actions.js';
import { collectFindings } from './diagnose-findings.js';
import {
  inspectSystem,
  type SystemPaths,
  type SystemState,
} from './system-state.js';
import type { ContrastResult } from './types.js';

export interface Finding {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
  evidence: string[];
  next: string;
}

export interface NextAction {
  skill: 'extract' | 'kami-design-tokens' | 'generate' | 'audit' | 'build' | 'diagnose';
  command?: string;
  reason: string;
}

export interface Diagnosis {
  state: SystemState;
  findings: Finding[];
  nextActions: NextAction[];
  audit?: {
    pass: boolean;
    minRatio: number;
    minApca: number;
    themes: Record<string, { pass: boolean; totalPairs: number; failing: ContrastResult[] }>;
  };
}

export function diagnoseDesignSystem(root: string, paths: SystemPaths): Diagnosis {
  const state = inspectSystem(root, paths);
  const { findings, audit } = collectFindings(state, paths);
  const nextActions = planNextActions(state, paths, audit);

  return {
    state,
    findings,
    nextActions,
    ...(audit !== undefined ? { audit } : {}),
  };
}
