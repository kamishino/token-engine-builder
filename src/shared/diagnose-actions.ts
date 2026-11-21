/**
 * diagnose-actions — Next-action planning for diagnoseDesignSystem: picks the
 * single highest-value pipeline step from the authored tree, not recipe presence.
 */
import { REQUIRED_ARTIFACT_NAMES } from './artifacts.js';
import type { Diagnosis, NextAction } from './diagnose.js';
import type { SystemPaths, SystemState } from './system-state.js';

export function planNextActions(
  state: SystemState,
  paths: SystemPaths,
  audit: Diagnosis['audit'],
): NextAction[] {
  // Determine nextActions from the authored tree, not recipe presence.
  const nextActions: NextAction[] = [];
  const auditSummary = audit;
  const hasAuthoredTree = state.tokens.status === 'present' && state.tokens.themes.length > 0;
  const specFlag = state.spec.status === 'valid' ? ` --spec "${paths.spec}"` : '';
  const selectorFlag = state.context.runtime === 'shadow-dom' ? ' --selector ":host, :root"' : '';
  if (!hasAuthoredTree) {
    if (state.spec.status === 'invalid') {
      nextActions.push({
        skill: 'kami-design-tokens',
        reason: `tokens.config.json is invalid: ${state.spec.error ?? 'validation error'}; prepare a reviewed fresh-tree proposal before generating`,
      });
    } else if (state.spec.status === 'valid') {
      nextActions.push({
        skill: 'generate',
        command: `node <skill-root>/scripts/token-engine.mjs generate --spec "${paths.spec}" --out "${paths.tokens}"`,
        reason:
          'review the proposed fresh tree, then generate once into the empty token destination',
      });
    } else {
      const extractAction: NextAction = {
        skill: 'extract',
        command:
          'node <skill-root>/scripts/token-engine.mjs extract --root . --out tokens.config.json',
        reason: 'existing project with colors or fonts in code: extract a candidate proposal',
      };
      const styleAction: NextAction = {
        skill: 'kami-design-tokens',
        reason: 'greenfield project: interview for brand personality and choose palette',
      };
      if (state.context.maturity === 'brownfield') {
        nextActions.push(extractAction, styleAction);
      } else {
        nextActions.push(styleAction, extractAction);
      }
    }
  } else if (state.spec.status === 'invalid') {
    nextActions.push({
      skill: 'kami-design-tokens',
      reason: `tokens.config.json is invalid: ${state.spec.error ?? 'validation error'}; the authored tree remains authoritative`,
    });
  } else if (state.auditStamp !== 'pass' || (auditSummary && !auditSummary.pass)) {
    nextActions.push({
      skill: 'audit',
      command: `node <skill-root>/scripts/token-engine.mjs audit --tokens "${paths.tokens}" --theme all${specFlag}`,
      reason: 'verify WCAG 2.1 and APCA contrast floors and record passing audit evidence',
    });
  } else if (
    state.build.status === 'missing' ||
    REQUIRED_ARTIFACT_NAMES.some((name) => !state.build.artifacts.includes(name))
  ) {
    nextActions.push({
      skill: 'build',
      command: `node <skill-root>/scripts/token-engine.mjs build --tokens "${paths.tokens}" --out "${paths.build}" --theme all${specFlag}${selectorFlag}`,
      reason: 'compile audited tokens to CSS variables, Tailwind @theme, and DESIGN.md',
    });
  } else {
    nextActions.push({
      skill: 'diagnose',
      command: 'node <skill-root>/scripts/token-engine.mjs diagnose --root .',
      reason: 'pipeline is healthy; run full design system review for holes and optimizations',
    });
  }
  return nextActions;
}
