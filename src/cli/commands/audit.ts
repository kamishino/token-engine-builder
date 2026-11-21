import { existsSync } from 'node:fs';
import { findPreAuditBaseline } from '../../shared/audit-baseline.js';
import { DEFAULT_MIN_APCA } from '../../shared/audit-policy.js';
import { auditTokens } from '../../shared/audit.js';
import { UsageError, type ParsedFlags } from '../../shared/cli-parse.js';
import { EXIT } from '../../shared/exit-codes.js';
import { fromCwd } from '../../shared/paths.js';
import { runCommand } from '../command.js';

function numericFlag(flags: ParsedFlags, flag: string): number {
  const raw = flags.get(flag);
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    throw new UsageError(`${flag} must be a number, got ${JSON.stringify(raw)}`);
  }
  return value;
}

export function runAudit(argv: string[] = process.argv.slice(2)): number {
  return runCommand('audit', argv, (flags) => {
    const tokensDir = fromCwd(flags.get('--tokens') ?? 'tokens');
    const theme = flags.get('--theme') ?? 'all';
    const specArg = flags.get('--spec');
    const specPath = specArg !== undefined ? fromCwd(specArg) : undefined;
    const minRatio = flags.has('--min-ratio') ? numericFlag(flags, '--min-ratio') : undefined;
    const minApca = flags.has('--min-apca') ? numericFlag(flags, '--min-apca') : DEFAULT_MIN_APCA;
    const dryRun = flags.has('--dry-run');
    const baselineArg = flags.get('--baseline');
    const baselinePath = baselineArg
      ? fromCwd(baselineArg)
      : findPreAuditBaseline(process.cwd());
    const asJson = flags.has('--json');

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
  });
}
