import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { evaluateAudit } from './audit-report.js';
import { resolveAuditPolicy } from './audit-policy.js';
import { usageText } from './cli-flags.js';
import { verifyGeneratedFiles } from './compiler.js';
import { fromCwd, getArg, hasFlag, resolveSkillPathPlaceholders } from './paths.js';
import { profileFileName, UI_PROFILE_IDS } from './profile-registry.js';
import { AUDIT_PAIRS } from './roles.js';
import {
  inspectSystem,
  resolveSystemPaths,
  type SystemPaths,
  type SystemState,
} from './system-state.js';
import { findTokenFiles, TOKEN_TIER_DIRS } from './tokens.js';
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

const REQUIRED_BUILD_ARTIFACTS = ['tokens.css', 'theme.css', 'components.md', 'DESIGN.md'];

export function diagnoseDesignSystem(root: string, paths: SystemPaths): Diagnosis {
  const state = inspectSystem(root, paths);
  const findings: Finding[] = [];

  // 1. Recipe findings: optional metadata, never the token authority.
  if (state.spec.status === 'missing') {
    findings.push({
      id: 'spec-missing',
      severity: 'info',
      title: 'No optional tokens.config.json recipe',
      detail:
        'No bootstrap/metadata recipe was found. Authored token JSON remains the authority; a recipe is only needed for an explicit fresh-tree proposal or declared audit floors.',
      evidence: [paths.spec],
      next: 'kami-design-tokens: continue with the authored tree; propose a fresh-tree recipe only when creating one',
    });
  } else if (state.spec.status === 'invalid') {
    findings.push({
      id: 'spec-invalid',
      severity: 'error',
      title: 'Invalid tokens.config.json',
      detail: state.spec.error ?? 'tokens.config.json failed validation',
      evidence: [state.spec.error ?? paths.spec],
      next:
        'kami-design-tokens: correct the recipe if it is part of the reviewed scope; existing authored tokens stay authoritative',
    });
  } else if (state.spec.warnings.length > 0) {
    findings.push({
      id: 'spec-warnings',
      severity: 'warning',
      title: 'tokens.config.json contains design warnings',
      detail: 'The specification carries warnings (e.g. out-of-gamut anchor or non-catalog name).',
      evidence: state.spec.warnings,
      next: 'token-engine generate: review printed warnings during token generation',
    });
  }

  // 2. Tokens findings
  if (state.tokens.status === 'missing') {
    findings.push({
      id: 'tokens-missing',
      severity: 'error',
      title: 'Missing tokens directory',
      detail: 'No 3-tier DTCG token tree found on disk.',
      evidence: [paths.tokens],
      next: `kami-design-tokens: review a fresh-tree proposal for ${paths.tokens} before any generate`,
    });
  } else if (state.tokens.themes.length === 0) {
    findings.push({
      id: 'no-token-themes',
      severity: 'error',
      title: 'No token themes found in tokens directory',
      detail: `Expected ${TOKEN_TIER_DIRS.primitive}/, ${TOKEN_TIER_DIRS.semantic}/ and ${TOKEN_TIER_DIRS.component}/ sources.`,
      evidence: [paths.tokens],
      next: 'initialize tokens with kami-design-token-setup or an explicit reviewed token-engine generate proposal',
    });
  }

  // 3. Bootstrap receipt findings (informational: authored edits are expected)
  if (state.provenance.status === 'tampered' || state.provenance.status === 'unreadable') {
    findings.push({
      id: `provenance-${state.provenance.status}`,
      severity: 'info',
      title: `Token sources differ from the bootstrap receipt (${state.provenance.status})`,
      detail:
        'Authored token edits are expected; audit the current tree instead of regenerating it.',
      evidence: [...state.provenance.changed, ...state.provenance.missing],
      next: 'token-engine audit: audit the authored token tree',
    });
  } else if (state.tokens.status === 'present' && state.provenance.status === 'absent') {
    findings.push({
      id: 'provenance-absent',
      severity: 'info',
      title: 'No bootstrap generation receipt',
      detail: 'The authored token tree was not created by token-engine generate.',
      evidence: [paths.tokens],
      next: 'token-engine audit: audit the authored token tree',
    });
  }

  // 4. Audit & contrast findings
  let auditSummary: Diagnosis['audit'];
  if (state.tokens.status === 'present' && state.tokens.themes.length > 0) {
    try {
      const policy = resolveAuditPolicy(
        state.spec.minWcagRatio === undefined ? {} : { minRatio: state.spec.minWcagRatio },
      );
      const auditRes = evaluateAudit(paths.tokens, {
        theme: 'all',
        ...policy,
      });

      const themesSummary: Record<
        string,
        { pass: boolean; totalPairs: number; failing: ContrastResult[] }
      > = {};
      for (const [tName, tReport] of Object.entries(auditRes.themes)) {
        const failing = tReport.pairs.filter((p) => !p.pass);
        themesSummary[tName] = {
          pass: tReport.pass,
          totalPairs: tReport.pairs.length,
          failing,
        };

        if (!tReport.pass) {
          const evidence = failing.map((p) =>
            p.suggestion !== undefined
              ? `${p.foreground} on ${p.background}: ${p.ratio.toFixed(2)}:1 (remedy: ${p.suggestion.alias})`
              : `${p.foreground} on ${p.background}: ${p.ratio.toFixed(2)}:1`,
          );
          evidence.push(...tReport.unresolvedAliases, ...tReport.rawValueViolations);
          findings.push({
            id: `audit-fail-${tName}`,
            severity: 'error',
            title: `Contrast audit failure in "${tName}" theme`,
            detail: `${failing.length} pair(s) failed WCAG 2.1 or APCA contrast thresholds.`,
            evidence,
            next: `kami-design-tokens: edit the affected authored baseline or theme overlay under ${paths.tokens}, then re-audit`,
          });
        }
      }

      auditSummary = {
        pass: auditRes.pass,
        minRatio: auditRes.minRatio,
        minApca: auditRes.minApca,
        themes: themesSummary,
      };
    } catch (err) {
      findings.push({
        id: 'audit-execution-error',
        severity: 'error',
        title: 'Audit execution error',
        detail: err instanceof Error ? err.message : String(err),
        evidence: [paths.tokens],
        next: 'token-engine audit: inspect token tree syntax and aliases',
      });
    }
  }

  // 5. Audit stamp finding
  if (state.tokens.status === 'present' && state.auditStamp !== 'pass') {
    findings.push({
      id: `audit-stamp-${state.auditStamp}`,
      severity: 'error',
      title: `Audit stamp is ${state.auditStamp}`,
      detail: 'No fresh passing audit stamp for this exact token tree.',
      evidence: [paths.tokens],
      next: `token-engine audit: run token-engine audit --tokens "${paths.tokens}" --theme all`,
    });
  }

  // 6. Component coverage
  if (state.tokens.status === 'present') {
    const requiredComponents = new Set(
      AUDIT_PAIRS.flatMap(({ fg, bg }) => {
        const res: string[] = [];
        if (fg.startsWith('component.')) res.push(fg.split('.')[1] as string);
        if (bg.startsWith('component.')) res.push(bg.split('.')[1] as string);
        return res;
      }),
    );
    const componentDir = join(paths.tokens, 'component');
    const existingFiles = findTokenFiles(componentDir).map((p) =>
      p.slice(componentDir.length + 1).replace(/\.tokens\.json$/, ''),
    );
    const missing = [...requiredComponents].filter((c) => !existingFiles.includes(c));
    if (missing.length > 0) {
      findings.push({
        id: 'component-coverage',
        severity: 'warning',
        title: 'Incomplete component token coverage',
        detail: `${missing.length} component(s) defined in audit pairs are missing from the component tier.`,
        evidence: missing,
        next: `kami-design-tokens: add authored component aliases and their semantic roles under ${paths.tokens}/component`,
      });
    }
  }

  // 8. Build findings
  if (state.build.status === 'missing') {
    findings.push({
      id: 'build-missing',
      severity: 'warning',
      title: 'Missing build directory',
      detail: 'Design tokens have not been compiled to CSS variables or Tailwind theme.',
      evidence: [paths.build],
      next: `token-engine build: run token-engine build --tokens "${paths.tokens}" --out "${paths.build}" --theme all`,
    });
  } else {
    const missingArtifacts = REQUIRED_BUILD_ARTIFACTS.filter(
      (name) => !state.build.artifacts.includes(name),
    );
    if (missingArtifacts.length > 0) {
      findings.push({
        id: 'build-incomplete',
        severity: 'warning',
        title: 'Incomplete build outputs',
        detail: `${missingArtifacts.length} standard artifact(s) are missing from the build directory.`,
        evidence: missingArtifacts,
        next: `token-engine build: run token-engine build --tokens "${paths.tokens}" --out "${paths.build}" --theme all --force`,
      });
    }

    if (state.cssProvenance.status === 'tampered' || state.cssProvenance.status === 'unreadable') {
      findings.push({
        id: 'css-provenance-tampered',
        severity: 'warning',
        title: `Build output provenance is ${state.cssProvenance.status}`,
        detail: `Generated CSS or Markdown files in ${paths.build} have been hand-edited.`,
        evidence: [...state.cssProvenance.changed, ...state.cssProvenance.missing],
        next: `token-engine build: run token-engine build --tokens "${paths.tokens}" --out "${paths.build}" --theme all --force`,
      });
    }

    const tokensCss = join(paths.build, 'tokens.css');
    const themeCss = join(paths.build, 'theme.css');
    const designMd = join(paths.build, 'DESIGN.md');
    if (existsSync(tokensCss) && existsSync(themeCss)) {
      const css = readFileSync(tokensCss, 'utf8');
      const theme = readFileSync(themeCss, 'utf8');
      const design = existsSync(designMd) ? readFileSync(designMd, 'utf8') : undefined;
      const problems = verifyGeneratedFiles({
        css,
        theme,
        ...(design !== undefined ? { design } : {}),
      });
      if (problems.length > 0) {
        findings.push({
          id: 'design-drift',
          severity: 'error',
          title: 'Build artifact verification failures',
          detail: 'Emitted CSS or documentation files failed internal consistency assertions.',
          evidence: problems,
          next: `token-engine build: run token-engine build --tokens "${paths.tokens}" --out "${paths.build}" --theme all --force`,
        });
      }
    }

    // Profiles check
    const missingProfiles: string[] = [];
    for (const id of UI_PROFILE_IDS) {
      const pFile = join(paths.build, 'profiles', profileFileName(id));
      if (!existsSync(pFile)) missingProfiles.push(id);
    }
    if (missingProfiles.length > 0) {
      findings.push({
        id: 'profile-coverage',
        severity: 'info',
        title: 'UI-library profiles not built',
        detail: `${missingProfiles.length} UI profile(s) have not been compiled in ${join(paths.build, 'profiles')}.`,
        evidence: missingProfiles,
        next: `token-engine build: run token-engine build --tokens "${paths.tokens}" --out "${join(paths.build, 'profiles')}" --profile <id>`,
      });
    }

    // Visualizer check
    const visPath = join(paths.build, 'visualizer.html');
    if (!existsSync(visPath)) {
      findings.push({
        id: 'visualizer-missing',
        severity: 'info',
        title: 'Visualizer inspection surface not generated',
        detail: 'visualizer.html is not present in the build directory.',
        evidence: [visPath],
        next: `token-engine build: run token-engine build --tokens "${paths.tokens}" --out "${paths.build}" --theme all --visualizer`,
      });
    }
  }

  // Sort findings: error -> warning -> info, then id
  const severityRank = { error: 0, warning: 1, info: 2 };
  findings.sort(
    (a, b) => severityRank[a.severity] - severityRank[b.severity] || a.id.localeCompare(b.id),
  );

  // Determine nextActions from the authored tree, not recipe presence.
  const nextActions: NextAction[] = [];
  const hasAuthoredTree = state.tokens.status === 'present' && state.tokens.themes.length > 0;
  const specFlag =
    state.spec.status === 'valid' ? ` --spec "${paths.spec}"` : '';
  const selectorFlag =
    state.context.runtime === 'shadow-dom' ? ' --selector ":host, :root"' : '';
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
        reason: 'review the proposed fresh tree, then generate once into the empty token destination',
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
    REQUIRED_BUILD_ARTIFACTS.some((name) => !state.build.artifacts.includes(name))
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

  return {
    state,
    findings,
    nextActions,
    ...(auditSummary !== undefined ? { audit: auditSummary } : {}),
  };
}

export function runDiagnose(argv = process.argv.slice(2)): number {
  if (hasFlag(argv, '--help')) {
    console.log(usageText('diagnose'));
    return 0;
  }

  const root = fromCwd(getArg(argv, '--root', '.'));
  const specArg = getArg(argv, '--spec');
  const tokensArg = getArg(argv, '--tokens');
  const buildArg = getArg(argv, '--build');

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
      : { ...action, command: resolveSkillPathPlaceholders(action.command, import.meta.url) },
  );
  console.log(JSON.stringify({ ...diagnosis, nextActions }, null, 2));
  return 0;
}
