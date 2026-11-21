/**
 * Pre-audit baseline file conventions: the `.pre-audit-baseline.json`
 * evidence file extracted before generation and its human-readable
 * Markdown companion.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** Pre-audit baseline JSON file name discovered beside the project root. */
export const PRE_AUDIT_BASELINE_JSON = '.pre-audit-baseline.json';
/** Human-readable companion written next to the baseline JSON. */
export const PRE_AUDIT_BASELINE_MD = 'pre-audit-baseline.md';

/** Default pre-audit baseline path inside `dir`, when the file exists. */
export function findPreAuditBaseline(dir: string): string | undefined {
  const candidate = join(dir, PRE_AUDIT_BASELINE_JSON);
  return existsSync(candidate) ? candidate : undefined;
}
