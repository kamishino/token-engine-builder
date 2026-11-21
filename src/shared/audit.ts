/**
 * audit — Core accessibility and contrast gatekeeper over a 3-tier token tree.
 */
import { existsSync, readFileSync } from 'node:fs';
import {
  computeDeltaScorecard,
  evaluateAudit,
  renderDeltaScorecardTable,
  type AuditResult,
  type DeltaScorecard,
  type PreAuditBaseline,
} from './audit-report.js';
import { usageText } from './cli-flags.js';
import { EXIT } from './exit-codes.js';
import { findPreAuditBaseline } from './audit-baseline.js';
import { DEFAULT_MIN_APCA, resolveAuditPolicy } from './audit-policy.js';
import { removeAuditStamp, writeAuditStamp } from './guard.js';
import { fromCwd, getArg, hasFlag } from './paths.js';
import { loadSpecOrError } from './spec.js';
import { tokensDirNotFound } from './tokens.js';
import type { Logger } from './types.js';

export interface AuditTokensOptions {
  tokensDir: string;
  specPath?: string | undefined;
  minRatio?: number | undefined;
  minApca?: number | undefined;
  theme?: string | undefined;
  baselinePath?: string | undefined;
  treeCache?: Map<string, unknown> | undefined;
  /** Compute results without writing or removing the audit stamp. */
  dryRun?: boolean | undefined;
  log?: Logger | undefined;
}

export interface AuditTokensResult {
  code: number;
  error?: string | undefined;
  report?: AuditResult | undefined;
  treeHash?: string | undefined;
  deltaScorecard?: DeltaScorecard | undefined;
}

/**
 * Read a pre-audit baseline from an explicit path. Missing or malformed
 * files simply mean "no baseline"; callers own discovery so the core audit
 * never borrows a baseline from an unrelated working directory.
 */
function readBaseline(path: string | undefined): PreAuditBaseline | undefined {
  if (path === undefined || !existsSync(path)) return undefined;
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as PreAuditBaseline;
  } catch {
    return undefined;
  }
}

export function auditTokens(opts: AuditTokensOptions): AuditTokensResult {
  const {
    tokensDir,
    specPath,
    theme = 'all',
    baselinePath,
    treeCache,
    dryRun = false,
    log = console.log,
  } = opts;

  let spec;
  if (specPath !== undefined) {
    const loaded = loadSpecOrError(specPath);
    if (!loaded.ok) {
      return { code: EXIT.VALIDATION, error: loaded.error };
    }
    spec = loaded.spec;
  }

  let policy;
  try {
    policy = resolveAuditPolicy({
      ...(spec === undefined ? {} : { spec }),
      ...(opts.minRatio === undefined ? {} : { minRatio: opts.minRatio }),
      ...(opts.minApca === undefined ? {} : { minApca: opts.minApca }),
    });
  } catch (error) {
    return {
      code: EXIT.USAGE,
      error: error instanceof Error ? error.message : String(error),
    };
  }
  const { minRatio, minApca } = policy;

  if (!existsSync(tokensDir)) {
    const lines = [
      tokensDirNotFound(tokensDir),
      'state: missing-tokens',
      `evidence: no authored token tree at ${tokensDir}`,
      'next: initialize tokens with kami-design-token-setup or an explicit token-engine generate proposal',
      'why: authored token JSON is the audit input',
    ];
    return {
      code: EXIT.USAGE,
      error: lines.join('\n'),
    };
  }

  const result = evaluateAudit(tokensDir, {
    theme,
    minRatio,
    minApca,
    cache: treeCache,
  });

  const baseline = readBaseline(baselinePath);

  const primaryReport =
    result.themes[theme] ?? result.themes['light'] ?? Object.values(result.themes)[0];
  const deltaScorecard =
    baseline && primaryReport ? computeDeltaScorecard(baseline, primaryReport) : undefined;

  if (deltaScorecard !== undefined) {
    log(renderDeltaScorecardTable(deltaScorecard));
  }

  const errorLines: string[] = [];
  for (const [name, report] of Object.entries(result.themes)) {
    log(`\n[${name}] min WCAG ratio ${minRatio}:1`);
    for (const pair of report.pairs) {
      const suffix =
        pair.kind === 'border'
          ? ' (border)'
          : pair.kind === 'decorative'
            ? ' (border, decorative)'
            : '';
      const line = `  ${pair.pass ? 'PASS' : 'FAIL'}  ${pair.ratio.toFixed(2)}:1  Lc ${pair.apcaLc.toFixed(1)}  ${pair.foreground} on ${pair.background}${suffix}`;
      log(line);
      if (!pair.pass) {
        errorLines.push(line);
        if (pair.suggestion !== undefined) {
          const sugLine = `        remedy: ${pair.suggestion.path} → ${pair.suggestion.alias} (${pair.suggestion.ratio.toFixed(2)}:1, Lc ${pair.suggestion.apcaLc.toFixed(1)})`;
          log(sugLine);
          errorLines.push(sugLine);
        }
      }
    }
    for (const item of report.unresolvedAliases) {
      const line = `  FAIL  unresolved alias: ${item}`;
      log(line);
      errorLines.push(line);
    }
    for (const item of report.rawValueViolations) {
      const line = `  FAIL  ${item}`;
      log(line);
      errorLines.push(line);
    }
  }

  if (result.provenance.status === 'tampered' || result.provenance.status === 'unreadable') {
    log(
      '  note: token sources differ from the bootstrap generation receipt (authored edits are expected)',
    );
  } else if (result.provenance.status === 'absent') {
    log('  note: no bootstrap generation receipt (authored tree)');
  }

  if (Object.keys(result.themes).length === 0) {
    const line = `  FAIL  no token themes found under ${tokensDir} (expected primitive/, semantic/ and component/)`;
    log(line);
    errorLines.push(line);
  }

  log(`\naudit ${result.pass ? 'PASS' : 'FAIL'}`);

  const auditedThemes = Object.keys(result.themes);
  let treeHash: string | undefined;
  if (dryRun) {
    log('  note: dry run — audit stamp not written');
  } else if (result.pass) {
    treeHash = writeAuditStamp(tokensDir, {
      minRatio: result.minRatio,
      minApca: result.minApca,
      themes: auditedThemes,
    });
  } else {
    // A failed audit of the current tree invalidates any earlier pass, even
    // when the tree itself is unchanged.
    removeAuditStamp(tokensDir);
  }

  return {
    code: result.pass ? EXIT.OK : EXIT.AUDIT,
    report: result,
    treeHash,
    deltaScorecard,
    error: result.pass ? undefined : errorLines.join('\n') || 'audit failed',
  };
}

export function runAudit(argv = process.argv.slice(2)): number {
  if (hasFlag(argv, '--help')) {
    console.log(usageText('audit'));
    return 0;
  }

  const tokensDir = fromCwd(getArg(argv, '--tokens', 'tokens'));
  const theme = getArg(argv, '--theme', 'all');
  const specArg = getArg(argv, '--spec');
  const specPath = specArg !== undefined ? fromCwd(specArg) : undefined;
  const minRatio = argv.includes('--min-ratio') ? Number(getArg(argv, '--min-ratio')) : undefined;
  const minApca = Number(getArg(argv, '--min-apca', String(DEFAULT_MIN_APCA)));
  const dryRun = hasFlag(argv, '--dry-run');
  const baselineArg = getArg(argv, '--baseline');
  const baselinePath = baselineArg ? fromCwd(baselineArg) : findPreAuditBaseline(process.cwd());
  const asJson = hasFlag(argv, '--json');

  if (asJson && !existsSync(tokensDir)) {
    console.log(
      JSON.stringify(
        {
          state: 'missing-tokens',
          evidence: [`tokens directory not found: ${tokensDir}`],
          next: 'initialize tokens with kami-design-token-setup or an explicit token-engine generate proposal',
          why: 'token-engine audit reads the authored token tree',
        },
        null,
        2,
      ),
    );
    return EXIT.USAGE;
  }

  const result = auditTokens({
    tokensDir,
    specPath,
    minRatio,
    minApca,
    theme,
    baselinePath,
    dryRun,
    log: asJson ? () => {} : console.log,
  });

  if (asJson && result.report) {
    const deltaScorecard = result.deltaScorecard;

    console.log(
      JSON.stringify(
        {
          pass: result.report.pass,
          minRatio: result.report.minRatio,
          minApca: result.report.minApca,
          provenance: result.report.provenance,
          auditedThemes: Object.keys(result.report.themes),
          ...(deltaScorecard === undefined ? {} : { deltaScorecard }),
          themes: result.report.themes,
        },
        null,
        2,
      ),
    );
  } else if (!asJson && result.error && result.code !== 0 && !result.report) {
    console.error(result.error);
  }

  return result.code;
}
