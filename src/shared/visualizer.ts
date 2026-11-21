/**
 * Interactive visualizer surface: zero-dep single-file HTML previewing color
 * ramps, typography, and components under the reader's theme.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { templatePath } from './paths.js';
import { renderKamiTemplate } from './ui.js';

export interface VisualizerModel {
  name: string;
  label: string;
  ramps: Array<{
    group: string;
    steps: Array<{
      step: string;
      value: string;
      hex?: string | undefined;
      semantics: string[];
    }>;
  }>;
  semantics: Array<{
    group: string;
    roles: Array<{
      path: string;
      value: string;
      hex?: string | undefined;
      source?: string | undefined;
    }>;
  }>;
  typography: {
    fontFamily: string;
    steps: Array<{
      step: string;
      fontSize: string;
      lineHeight?: string | undefined;
    }>;
    weights: Array<{
      name: string;
      value: string;
    }>;
  };
  cssVars: {
    bg: string;
    surface: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryText: string;
    border: string;
    radius: string;
    font: string;
  };
}

const VISUALIZER_TEMPLATES = [
  'document.html',
  'specimen-vars.html',
  'ramp-group.html',
  'ramp-step.html',
  'hex-chip.html',
  'oklch-value.html',
  'badges.html',
  'badge.html',
  'semantic-group.html',
  'semantic-row.html',
  'type-header.html',
  'type-table.html',
  'type-step.html',
  'weights.html',
  'weight.html',
  'empty.html',
] as const;

type VisualizerTemplateName = (typeof VISUALIZER_TEMPLATES)[number];
function visualizerTemplateDir(): string {
  return templatePath(import.meta.url, 'visualizer');
}

function loadVisualizerTemplates(): Record<VisualizerTemplateName, string> {
  const dir = visualizerTemplateDir();
  const out = {} as Record<VisualizerTemplateName, string>;
  for (const name of VISUALIZER_TEMPLATES) {
    try {
      out[name] = readFileSync(join(dir, name), 'utf8');
    } catch (error) {
      throw new Error(`shared visualizer template missing: visualizer/${name}`, { cause: error });
    }
  }
  return out;
}

function emptyState(t: Record<VisualizerTemplateName, string>, message: string): string {
  return renderKamiTemplate(t['empty.html'], { message });
}

function shortSemanticName(path: string): string {
  return path.startsWith('semantic.color.') ? path.slice('semantic.color.'.length) : path;
}

function renderRampStep(
  t: Record<VisualizerTemplateName, string>,
  s: { step: string; value: string; hex?: string | undefined; semantics: string[] },
): string {
  const badges =
    s.semantics.length === 0
      ? ''
      : renderKamiTemplate(
          t['badges.html'],
          {},
          {
            badges: s.semantics
              .map((sem) =>
                renderKamiTemplate(t['badge.html'], { full: sem, short: shortSemanticName(sem) }),
              )
              .join(''),
          },
        );
  return renderKamiTemplate(
    t['ramp-step.html'],
    {
      step: s.step,
      value: s.value,
      stepColor: Number(s.step) >= 600 ? '#fff' : '#000',
    },
    {
      hex: s.hex ? renderKamiTemplate(t['hex-chip.html'], { hex: s.hex }) : '',
      oklch: renderKamiTemplate(t['oklch-value.html'], { value: s.value }),
      badges,
    },
  );
}

function renderSemantics(
  t: Record<VisualizerTemplateName, string>,
  groups: VisualizerModel['semantics'],
): string {
  if (groups.length === 0) return emptyState(t, 'No semantic color tokens in this theme.');
  return groups
    .map(({ group, roles }) =>
      renderKamiTemplate(
        t['semantic-group.html'],
        { group },
        {
          rows: roles
            .map((r) =>
              renderKamiTemplate(t['semantic-row.html'], {
                swatch: r.value,
                role: shortSemanticName(r.path),
                hex: r.hex ?? '—',
                value: r.value,
                source: r.source ? `{${r.source}}` : '—',
              }),
            )
            .join(''),
        },
      ),
    )
    .join('');
}

export function renderVisualizerHtml(model: VisualizerModel): string {
  const t = loadVisualizerTemplates();
  const rampHtml =
    model.ramps.length === 0
      ? emptyState(t, 'No color ramp tokens in this theme.')
      : model.ramps
          .map(({ group, steps }) =>
            renderKamiTemplate(
              t['ramp-group.html'],
              { group },
              {
                chips: steps.map((s) => renderRampStep(t, s)).join(''),
              },
            ),
          )
          .join('');
  const semanticsHtml = renderSemantics(t, model.semantics);
  const typeStepsHtml =
    model.typography.steps.length === 0
      ? emptyState(t, 'No typography tokens in this theme.')
      : renderKamiTemplate(
          t['type-table.html'],
          {},
          {
            rows: model.typography.steps
              .map((s) =>
                renderKamiTemplate(t['type-step.html'], {
                  step: s.step,
                  fontSize: s.fontSize,
                  lineHeight: s.lineHeight ?? 'inherit',
                  lineHeightValue: s.lineHeight ?? '—',
                }),
              )
              .join(''),
          },
        );
  const weightsHtml =
    model.typography.weights.length > 0
      ? renderKamiTemplate(
          t['weights.html'],
          {},
          {
            weights: model.typography.weights
              .map((w) => renderKamiTemplate(t['weight.html'], { name: w.name, value: w.value }))
              .join(''),
          },
        )
      : '';
  const typographyHtml =
    renderKamiTemplate(t['type-header.html'], { fontFamily: model.typography.fontFamily }) +
    typeStepsHtml +
    (model.typography.steps.length > 0 ? weightsHtml : '');
  return renderKamiTemplate(
    t['document.html'],
    { name: model.name, label: model.label },
    {
      specimenVars: renderKamiTemplate(t['specimen-vars.html'], {
        bg: model.cssVars.bg,
        surface: model.cssVars.surface,
        text: model.cssVars.text,
        textMuted: model.cssVars.textMuted,
        primary: model.cssVars.primary,
        primaryText: model.cssVars.primaryText,
        border: model.cssVars.border,
        radius: model.cssVars.radius,
        font: model.cssVars.font,
      }),
      ramps: rampHtml,
      semantics: semanticsHtml,
      typography: typographyHtml,
    },
  );
}
