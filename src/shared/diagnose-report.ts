/**
 * diagnose-report — renders a diagnosis as one self-contained HTML file from
 * the packaged diagnostic-report templates. Text is escaped by the template
 * binder; the shared presentation and pinned vendor CSS are inlined, so the
 * report needs no network.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Diagnosis } from './diagnose.js';
import { templatePath } from './paths.js';
import { readKamiUiResources, renderKamiTemplate } from './ui.js';

const REPORT_TEMPLATES = [
  'document.html',
  'status-table.html',
  'status-row.html',
  'pipeline-step.html',
  'finding.html',
  'evidence-line.html',
  'no-findings.html',
] as const;

type ReportTemplateName = (typeof REPORT_TEMPLATES)[number];

function loadReportTemplates(): Record<ReportTemplateName, string> {
  const dir = templatePath(import.meta.url, 'diagnostic-report');
  const out = {} as Record<ReportTemplateName, string>;
  for (const name of REPORT_TEMPLATES) {
    try {
      out[name] = readFileSync(join(dir, name), 'utf8');
    } catch (error) {
      throw new Error(`shared report template missing: diagnostic-report/${name}`, {
        cause: error,
      });
    }
  }
  return out;
}

export interface DiagnosisReportOptions {
  /** Name shown in the title and header. */
  project: string;
  /** Generation time, already formatted. */
  timestamp: string;
}

/** Render the health review for a diagnosis; next-action commands are printed as given. */
export function renderDiagnosisReport(
  diagnosis: Pick<Diagnosis, 'state' | 'findings' | 'nextActions' | 'audit'>,
  options: DiagnosisReportOptions,
): string {
  const t = loadReportTemplates();
  const ui = readKamiUiResources();
  const { state, findings, nextActions, audit } = diagnosis;

  const statusRows: Array<[string, string]> = [
    ['Recipe (optional)', state.spec.status],
    [
      'Authored tokens',
      state.tokens.status === 'present'
        ? `present (${state.tokens.themes.join(', ') || 'no themes'})`
        : 'missing',
    ],
    ['Audit stamp', state.auditStamp],
    [
      'Derived outputs',
      state.build.status === 'present'
        ? `present (${state.build.artifacts.length} files)`
        : 'missing',
    ],
    ['Project', `${state.context.maturity}, ${state.context.runtime}`],
  ];
  const statusTable = renderKamiTemplate(
    t['status-table.html'],
    {},
    {
      rows: statusRows
        .map(([name, status]) => renderKamiTemplate(t['status-row.html'], { name, status }))
        .join(''),
    },
  );

  const pipelineSteps: Array<[string, string]> = [
    ['Tokens', state.tokens.status],
    ['Audit', state.auditStamp],
    ['Build', state.build.status],
  ];
  if (audit !== undefined) {
    for (const [theme, result] of Object.entries(audit.themes)) {
      pipelineSteps.push([
        `Contrast, ${theme}`,
        result.pass
          ? `pass (${result.totalPairs} pairs)`
          : `${result.failing.length} of ${result.totalPairs} pairs fail`,
      ]);
    }
  }
  const pipeline = pipelineSteps
    .map(([step, status]) => renderKamiTemplate(t['pipeline-step.html'], { step, status }))
    .join('');

  const findingsHtml =
    findings.length === 0
      ? t['no-findings.html']
      : findings
          .map((finding) =>
            renderKamiTemplate(
              t['finding.html'],
              {
                title: finding.title,
                severity: finding.severity,
                detail: finding.detail,
                next: finding.next,
              },
              {
                evidence: finding.evidence
                  .map((line) => renderKamiTemplate(t['evidence-line.html'], { line }))
                  .join(''),
              },
            ),
          )
          .join('');

  const top = nextActions[0];
  return renderKamiTemplate(
    t['document.html'],
    {
      project: options.project,
      timestamp: options.timestamp,
      recommendation:
        top === undefined ? 'No action needed: the design system is healthy.' : top.reason,
      command: top?.command ?? (top === undefined ? 'none' : top.skill),
    },
    {
      vendorCss: `<style>${ui.vendor['basecoat.cdn.min.css'] ?? ''}</style>`,
      sharedCss: `<style>${ui.presentationCss}</style>`,
      statusTable,
      pipeline,
      findings: findingsHtml,
    },
  );
}
