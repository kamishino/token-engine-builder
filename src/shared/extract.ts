/**
 * extract — scan an existing project (CSS/SCSS/JSON/JS/TS/HTML) for color,
 * font, and radius signals and write a candidate tokens.config.json.
 *
 * Extraction is evidence, not migration: nothing scanned is modified, and
 * the candidate must pass kami-design-tokens read-back before generation runs.
 * Sibling modules own the pieces: `extract-scan` (source scanning),
 * `extract-render` (rendered capture), `extract-compose` (spec composition),
 * `extract-baseline` (pre-audit baseline).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { PRE_AUDIT_BASELINE_JSON, PRE_AUDIT_BASELINE_MD } from './audit-baseline.js';
import { formatOklch } from './colors.js';
import { EXIT, type ExitCode } from './exit-codes.js';
import { extractColorPairs, renderPreAuditMarkdown } from './extract-baseline.js';
import { candidateWeight, composeStyleSpec, rankCandidates } from './extract-compose.js';
import { scanRenderedTarget } from './extract-render.js';
import { createScanState, findSourceFiles, scanFile } from './extract-scan.js';
import { decideWrite } from './guard.js';
import { validateStyleSpec } from './spec.js';
import type { Logger, OklchColor, StyleSpec } from './types.js';

export interface ExtractSpecOptions {
  rootDir: string;
  url?: string | undefined;
  htmlPath?: string | undefined;
  outPath: string;
  auditBaseline?: boolean | undefined;
  baselineOutPath?: string | undefined;
  force?: boolean | undefined;
  dryRun?: boolean | undefined;
  log?: Logger | undefined;
}

export interface ExtractSpecResult {
  code: ExitCode;
  error?: string | undefined;
  spec?: StyleSpec | undefined;
}

export async function extractSpec(opts: ExtractSpecOptions): Promise<ExtractSpecResult> {
  const {
    rootDir,
    url,
    htmlPath,
    outPath,
    auditBaseline = false,
    baselineOutPath,
    force = false,
    dryRun = false,
    log = console.log,
  } = opts;

  if (!existsSync(rootDir)) {
    return { code: EXIT.USAGE, error: `root not found: ${rootDir}` };
  }
  if (htmlPath !== undefined && !existsSync(htmlPath)) {
    return { code: EXIT.USAGE, error: `html file not found: ${htmlPath}` };
  }
  if (!dryRun) {
    const decision = decideWrite({ paths: [outPath], tamper: null, force });
    if (decision.kind === 'refuse') {
      return { code: EXIT.REFUSAL, error: `output exists: ${outPath} (pass --force to overwrite)` };
    }
  }
  const state = createScanState();
  const scannedFiles: Array<{ text: string; file: string }> = [];

  if (url !== undefined || htmlPath !== undefined) {
    const htmlContent = htmlPath === undefined ? undefined : readFileSync(htmlPath, 'utf8');
    const sourceName = htmlPath === undefined ? (url ?? 'rendered') : basename(htmlPath);
    const rendered = await scanRenderedTarget(
      {
        ...(url === undefined ? {} : { url }),
        ...(htmlContent === undefined ? {} : { html: htmlContent }),
        sourceName,
      },
      state,
    );
    if (!rendered.ok) {
      return { code: EXIT.GENERIC, error: `rendered extraction error: ${rendered.error}` };
    }
  } else {
    for (const file of findSourceFiles(rootDir)) {
      const rel = relative(rootDir, file).replaceAll('\\', '/');
      let text: string;
      try {
        text = readFileSync(file, 'utf8');
      } catch {
        continue;
      }
      scannedFiles.push({ text, file: rel });
      scanFile(text, rel, state);
    }
  }

  const ranked = rankCandidates(state.candidates.values());
  const evidenceSummary = ranked.slice(0, 5).map((candidate) => ({
    value: formatOklch(candidate.color),
    source: candidate.source,
    name: candidate.name,
    score: Math.round(candidateWeight(candidate)),
  }));

  let projectName = basename(rootDir);
  try {
    const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8')) as {
      name?: string;
    };
    if (typeof pkg.name === 'string' && pkg.name.length > 0)
      projectName = pkg.name.replace(/^@[^/]+\//, '');
  } catch {
    // basename fallback already set
  }

  const composed = composeStyleSpec({
    candidates: [...state.candidates.values()],
    tailwindColors: state.tailwindColors,
    ...(state.fontFamily === undefined ? {} : { fontFamily: state.fontFamily }),
    radiusCounts: state.radiusCounts,
    ...(state.frontmatter === undefined ? {} : { frontmatter: state.frontmatter }),
    projectName,
  });
  if (composed === null) {
    return {
      code: EXIT.GENERIC,
      error: 'no color signals found — fall back to the kami-design-tokens interview',
    };
  }
  const { spec, notes: frontmatterNotes } = composed;
  const anchor = spec.palette[0]?.anchor as OklchColor;
  const validation = validateStyleSpec(spec);
  if (!validation.valid) {
    return {
      code: EXIT.VALIDATION,
      error: `candidate tokens config validation failed: ${validation.errors.join('; ')}`,
    };
  }
  for (const warning of validation.warnings) {
    log(`warning: ${warning}`);
  }
  if (dryRun) {
    log(JSON.stringify({ spec, evidence: evidenceSummary, notes: frontmatterNotes }, null, 2));
    return { code: EXIT.OK, spec };
  }

  writeFileSync(outPath, `${JSON.stringify(spec, null, 2)}\n`, 'utf8');
  for (const note of frontmatterNotes) log(note);
  for (const entry of evidenceSummary) {
    log(`evidence: ${entry.value} (${entry.source}${entry.name ? `, ${entry.name}` : ''})`);
  }
  log(`extracted candidate anchor ${formatOklch(anchor)} → ${outPath}`);

  if (auditBaseline) {
    const baseline = extractColorPairs(scannedFiles);
    const baselineJsonPath = baselineOutPath ?? join(dirname(outPath), PRE_AUDIT_BASELINE_JSON);
    const baselineMdPath = baselineOutPath
      ? `${baselineJsonPath.replace(/\.json$/, '')}.md`
      : join(dirname(outPath), PRE_AUDIT_BASELINE_MD);

    writeFileSync(baselineJsonPath, `${JSON.stringify(baseline, null, 2)}\n`, 'utf8');
    writeFileSync(baselineMdPath, renderPreAuditMarkdown(baseline), 'utf8');
    log(
      `pre-audit baseline: ${baseline.summary.total} pair(s) evaluated (${baseline.summary.passWcag} pass, ${baseline.summary.failWcag} fail) → ${basename(baselineJsonPath)}`,
    );
  }

  log('next: kami-design-tokens read-back (confirm or veto), then token-engine generate');
  return { code: EXIT.OK, spec };
}
