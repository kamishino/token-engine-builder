import { buildFeedbackColors, buildRamp, dtcgColorValue } from './colors.js';
import { paletteRoleExtensions } from './roles.js';
import {
  baselinePx,
  pairedLineHeights,
  radiusScale,
  rhythmScale,
  spacingScale,
  typographyScale,
} from './scales.js';
import { planThemes } from './theme-plan.js';
import {
  DEFAULT_THEME,
  setTokenLeaf,
  THEME_DIR,
  TOKEN_TIER_DIRS,
  walkTokenLeaves,
  type JsonObject,
} from './tokens.js';
import type { ColorRamp, DtcgDimensionValue, StyleSpec, TokenGroup } from './types.js';

export interface PlannedTokenFile {
  segments: string[];
  data: unknown;
  note?: string;
}

const THEME_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function rampGroup(ramp: ColorRamp, description?: string, role?: string): TokenGroup {
  const group: TokenGroup = {};
  for (const [step, color] of Object.entries(ramp)) {
    group[step] = {
      $value: dtcgColorValue(color),
      $type: 'color',
      ...(description === undefined ? {} : { $description: description }),
      ...(role === undefined || Number(step) !== 500
        ? {}
        : { $extensions: paletteRoleExtensions(role) }),
    };
  }
  return group;
}

/** Leaves the theme proposal changes relative to the shared baseline. */
function diffTheme(theme: JsonObject, base: JsonObject): JsonObject {
  const baseValues = new Map<string, unknown>();
  walkTokenLeaves(base, '.', (path, record) => baseValues.set(path, record['$value']));
  const diff: JsonObject = {};
  walkTokenLeaves(theme, '.', (path, record) => {
    if (JSON.stringify(baseValues.get(path)) === JSON.stringify(record['$value'])) return;
    setTokenLeaf(diff, path.split('.'), record);
  });
  return diff;
}

export function planTokenFiles(spec: StyleSpec): PlannedTokenFile[] {
  const stepCount = spec.rampSteps ?? 11;
  const baseLineHeight = spec.typography.baseLineHeight ?? 1.5;
  const planned: PlannedTokenFile[] = [];

  planned.push({
    segments: [TOKEN_TIER_DIRS.primitive, 'color.tokens.json'],
    note: 'palette ramps, anchors on step 500',
    data: {
      $description: `Tier 1 — palette ramps for "${spec.name}" (${stepCount} steps, anchors on step 500). Generated.`,
      color: {
        $type: 'color',
        white: { $value: dtcgColorValue({ l: 1, c: 0, h: 0, alpha: 1 }), $type: 'color' },
        black: { $value: dtcgColorValue({ l: 0, c: 0, h: 0, alpha: 1 }), $type: 'color' },
        ...Object.fromEntries(
          spec.palette.map((entry) => [
            entry.name,
            rampGroup(
              buildRamp(entry.anchor, stepCount),
              `${entry.role} — ${entry.name}`,
              entry.role,
            ),
          ]),
        ),
        neutral: rampGroup(
          buildRamp({ l: 0.6, c: spec.neutralChroma, h: spec.neutralHue }, stepCount),
        ),
        feedback: Object.fromEntries(
          Object.entries(buildFeedbackColors()).map(([role, color]) => [
            role,
            rampGroup(buildRamp(color, stepCount)),
          ]),
        ),
      },
    },
  });

  planned.push({
    segments: [TOKEN_TIER_DIRS.primitive, 'typography.tokens.json'],
    data: {
      $description: `Tier 1 — modular type scale (base ${spec.typography.baseSizePx}px, ratio ${spec.typography.ratio}). Generated.`,
      'font-family': { $type: 'fontFamily', sans: { $value: spec.typography.fontFamily } },
      'font-size': typographyScale(spec.typography.baseSizePx, spec.typography.ratio),
      'font-weight': {
        $type: 'fontWeight',
        regular: { $value: 400 },
        medium: { $value: 500 },
        semibold: { $value: 600 },
        bold: { $value: 700 },
      },
      'line-height': pairedLineHeights(
        spec.typography.baseSizePx,
        spec.typography.ratio,
        baseLineHeight,
      ),
      rhythm: rhythmScale(baselinePx(spec.typography.baseSizePx, baseLineHeight)),
    },
  });

  const spacing = spacingScale(spec.spacingBasePx, spec.density) as TokenGroup;
  planned.push({
    segments: [TOKEN_TIER_DIRS.primitive, 'spacing.tokens.json'],
    data: {
      $description: `Tier 1 — ${spec.spacingBasePx}px-base spacing (${spec.density}). Generated.`,
      spacing,
    },
  });

  const gutter = (level: string): DtcgDimensionValue => {
    const token = spacing[level] as { $value: DtcgDimensionValue } | undefined;
    if (token === undefined) throw new Error(`spacing scale has no level "${level}"`);
    return token.$value;
  };
  planned.push({
    segments: [TOKEN_TIER_DIRS.primitive, 'grid.tokens.json'],
    note: 'raw gutters derived from the generated spacing scale',
    data: {
      $description:
        'Tier 1 — horizontal rhythm grid: breakpoints, container widths, raw gutters. Generated.',
      breakpoint: {
        $type: 'dimension',
        sm: { $value: { value: 640, unit: 'px' }, $type: 'dimension' },
        md: { $value: { value: 768, unit: 'px' }, $type: 'dimension' },
        lg: { $value: { value: 1024, unit: 'px' }, $type: 'dimension' },
        xl: { $value: { value: 1280, unit: 'px' }, $type: 'dimension' },
      },
      container: {
        $type: 'dimension',
        sm: { $value: { value: 640, unit: 'px' }, $type: 'dimension' },
        md: { $value: { value: 768, unit: 'px' }, $type: 'dimension' },
        lg: { $value: { value: 1024, unit: 'px' }, $type: 'dimension' },
        xl: { $value: { value: 1280, unit: 'px' }, $type: 'dimension' },
        '2xl': { $value: { value: 1536, unit: 'px' }, $type: 'dimension' },
      },
      grid: {
        gutter: {
          $type: 'dimension',
          sm: { $value: gutter('4'), $type: 'dimension' },
          md: { $value: gutter('6'), $type: 'dimension' },
          lg: { $value: gutter('8'), $type: 'dimension' },
        },
      },
    },
  });

  planned.push({
    segments: [TOKEN_TIER_DIRS.primitive, 'radius.tokens.json'],
    data: {
      $description: 'Tier 1 — corner radii. Generated.',
      radius: radiusScale(spec.radius),
    },
  });

  const proposals = planThemes(spec);
  const light = proposals.find((proposal) => proposal.theme === DEFAULT_THEME);
  if (light === undefined) throw new Error('generated themes are missing the light baseline');
  const lightData = light.data as JsonObject;

  planned.push({
    segments: [TOKEN_TIER_DIRS.semantic, 'color.tokens.json'],
    note: 'shared light baseline',
    data: {
      $description:
        'Tier 2 — semantic color roles (shared light baseline). Aliases only; generated.',
      semantic: lightData['semantic'],
    },
  });
  planned.push({
    segments: [TOKEN_TIER_DIRS.semantic, 'spacing.tokens.json'],
    note: 'shared layout baseline',
    data: {
      $description:
        'Tier 2 — semantic layout roles (shared baseline). Aliases only; generated.',
      layout: lightData['layout'],
    },
  });

  for (const proposal of proposals) {
    if (proposal.theme === DEFAULT_THEME) continue;
    if (!THEME_NAME.test(proposal.theme) || proposal.theme === 'all') {
      throw new Error(
        `theme name "${proposal.theme}" must be kebab-case and cannot be "light" or "all"`,
      );
    }
    const diff = diffTheme(proposal.data as JsonObject, lightData);
    const semanticDiff = diff['semantic'] as JsonObject | undefined;
    const layoutDiff = diff['layout'] as JsonObject | undefined;
    if (semanticDiff !== undefined) {
      planned.push({
        segments: [THEME_DIR, proposal.theme, TOKEN_TIER_DIRS.semantic, 'color.tokens.json'],
        note: `${proposal.theme} color overrides`,
        data: {
          $description: `Theme overlay — ${proposal.theme} semantic color overrides. Sparse aliases only; generated.`,
          semantic: semanticDiff,
        },
      });
    }
    if (layoutDiff !== undefined) {
      planned.push({
        segments: [THEME_DIR, proposal.theme, TOKEN_TIER_DIRS.semantic, 'spacing.tokens.json'],
        note: `${proposal.theme} layout overrides`,
        data: {
          $description: `Theme overlay — ${proposal.theme} semantic layout overrides. Sparse aliases only; generated.`,
          layout: layoutDiff,
        },
      });
    }
  }

  return planned;
}
