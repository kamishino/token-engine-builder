/**
 * Style Dictionary v5 ESM programmatic builder.
 *
 * Custom hooks (the v4 registration surface):
 * - `color/oklch` transform: DTCG color object → CSS `oklch()` string.
 * - `dimension/rem` transform: DTCG dimension object → rem string (16px base).
 * - `tailwind/v4-theme` format: resolved tokens → Tailwind v4 `@theme` block.
 *
 * Sources are expanded + merged here and passed to Style Dictionary as inline
 * `tokens`: SD's own glob loader (@bundled-es-modules/glob) does not survive
 * being re-bundled into a standalone .mjs, and this keeps builds portable.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import StyleDictionary from 'style-dictionary';
import { fileHeader, formattedVariables, usesReferences } from 'style-dictionary/utils';
import { clampToSrgb, dtcgToOklch, formatOklch, oklchToHex, parseToOklch } from './colors.js';
import { SEMANTIC_ROLE_PATHS } from './roles.js';
import { TYPE_STEPS } from './scales.js';
import { loadTokenTree, type JsonObject } from './tokens.js';
import type { BuildTokensOptions, DtcgColorValue, StyleSpec } from './types.js';
import { renderVisualizerHtml, type VisualizerModel } from './visualizer.js';

export interface ResolvedToken {
  $value?: unknown;
  value?: unknown;
  $type?: string;
  $description?: string;
  type?: string;
  name: string;
  path: string[];
  original?: { $value?: unknown; value?: unknown };
  $extensions?: Record<string, unknown>;
}
type SdToken = ResolvedToken;

export class ResolvedDictionary {
  readonly tokens: readonly ResolvedToken[];
  readonly values: Map<string, string>;

  constructor(tokens: readonly ResolvedToken[]) {
    this.tokens = tokens;
    const map = new Map<string, string>();
    for (const token of tokens) {
      map.set(token.path.join('.'), String(tokenValue(token)));
    }
    this.values = map;
  }

  optional(path: string, fallback: string): string {
    return this.values.get(path) ?? fallback;
  }

  require(path: string, formatName: string): string {
    const val = this.values.get(path);
    if (!val) {
      throw new Error(`format ${formatName}: missing required token "${path}"`);
    }
    return val;
  }
}

export function tokenValue(token: ResolvedToken): unknown {
  return token.$value ?? token.value ?? token.original?.$value ?? token.original?.value;
}
const oklchTransform = {
  name: 'color/oklch',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'color',
  transform: (token: SdToken) => {
    const value = tokenValue(token);
    if (typeof value === 'string' && !usesReferences(value)) return formatOklch(dtcgToOklch(value));
    if (value !== null && typeof value === 'object' && 'colorSpace' in value) {
      return formatOklch(dtcgToOklch(value as DtcgColorValue));
    }
    return value;
  },
};

/** rem strings rounded to 4dp (stylelint `number-max-precision` + no float dust). */
function toRem(px: number): string {
  if (px === 0) return '0';
  return `${Number((px / 16).toFixed(4))}rem`;
}

const dimensionRemTransform = {
  name: 'dimension/rem',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'dimension',
  transform: (token: SdToken) => {
    const value = tokenValue(token);
    if (value !== null && typeof value === 'object' && 'value' in value && 'unit' in value) {
      const dimension = value as { value: number; unit: string };
      if (dimension.unit === 'rem') return `${dimension.value}rem`;
      return toRem(dimension.value);
    }
    if (typeof value === 'number') return toRem(value);
    return value;
  },
};

/** DTCG dimension object → CSS length, preserving its authored unit (shadows stay px). */
function dimensionToCss(value: unknown): string {
  if (value !== null && typeof value === 'object' && 'value' in value && 'unit' in value) {
    const dimension = value as { value: number; unit: string };
    return dimension.value === 0 ? '0' : `${dimension.value}${dimension.unit}`;
  }
  return String(value);
}

const durationCssTransform = {
  name: 'duration/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'duration',
  transform: (token: SdToken) => dimensionToCss(tokenValue(token)),
};

const cubicBezierCssTransform = {
  name: 'cubicBezier/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'cubicBezier',
  transform: (token: SdToken) => {
    const value = tokenValue(token);
    return Array.isArray(value) ? `cubic-bezier(${value.join(', ')})` : value;
  },
};

interface ShadowValue {
  color?: DtcgColorValue | string;
  offsetX?: unknown;
  offsetY?: unknown;
  blur?: unknown;
  spread?: unknown;
  inset?: boolean;
}

const shadowCssTransform = {
  name: 'shadow/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'shadow',
  transform: (token: SdToken) => {
    const compose = (shadow: ShadowValue): string =>
      [
        shadow.inset === true ? 'inset' : '',
        dimensionToCss(shadow.offsetX ?? 0),
        dimensionToCss(shadow.offsetY ?? 0),
        dimensionToCss(shadow.blur ?? 0),
        dimensionToCss(shadow.spread ?? 0),
        shadow.color === undefined ? '' : formatOklch(dtcgToOklch(shadow.color)),
      ]
        .filter((part) => part !== '')
        .join(' ');
    const value = tokenValue(token);
    if (Array.isArray(value)) return value.map((entry) => compose(entry as ShadowValue)).join(', ');
    if (value !== null && typeof value === 'object') return compose(value as ShadowValue);
    return value;
  },
};

/** Dimension transform that preserves the authored unit (16px stays 16px, 1rem stays 1rem). */
const dimensionPreserveTransform = {
  name: 'dimension/preserve',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'dimension',
  transform: (token: SdToken) => dimensionToCss(tokenValue(token)),
};

/** Quote a family name containing whitespace so it survives as one CSS family. */
function quoteFamily(family: string): string {
  const trimmed = family.trim();
  return /\s/.test(trimmed) && !/^["'].*["']$/.test(trimmed) ? `"${trimmed}"` : trimmed;
}

const fontFamilyCssTransform = {
  name: 'fontFamily/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'fontFamily',
  transform: (token: SdToken) => {
    const value = tokenValue(token);
    if (Array.isArray(value)) return value.map((entry) => quoteFamily(String(entry))).join(', ');
    return typeof value === 'string' ? value : String(value);
  },
};

const fontWeightCssTransform = {
  name: 'fontWeight/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'fontWeight',
  transform: (token: SdToken) => {
    const value = tokenValue(token);
    return typeof value === 'number' ? String(value) : value;
  },
};

/** camelCase path segment → kebab-case (`bgHover` → `bg-hover`), digits untouched. */
function kebab(segment: string): string {
  return segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Tailwind v4 `@theme` property name: namespace prefix + kebab-cased path.
 * Redundant head segments are stripped (`font-family/sans` → `--font-sans`,
 * `spacing/1` → `--spacing-1`); `font-size/*` lands in the `--text-*`
 * namespace and `radius/*` in `--radius-*`, matching Tailwind v4.
 */
function themeName(type: string, path: string[]): string {
  const segments = path.map(kebab);
  if (type === 'color') {
    const rest = segments[0] === 'color' ? segments.slice(1) : segments;
    return `--color-${rest.join('-')}`;
  }
  if (type === 'fontFamily') return `--font-${segments.slice(1).join('-')}`;
  if (type === 'fontWeight') return `--font-weight-${segments.slice(1).join('-')}`;
  if (type === 'dimension' && segments[0] === 'font-size') {
    return `--text-${segments.slice(1).join('-')}`;
  }
  if (type === 'number' && segments[0] === 'line-height') {
    return `--leading-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'rhythm') {
    return `--rhythm-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'breakpoint') {
    return `--breakpoint-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'container') {
    return `--container-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'grid') {
    return `--grid-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'radius') {
    return `--radius-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'layout') {
    return `--layout-${segments.slice(1).join('-')}`;
  }
  if (type === 'dimension' && segments[0] === 'spacing') {
    return `--spacing-${segments.slice(1).join('-')}`;
  }
  if (type === 'shadow' && segments[0] === 'shadow') {
    return `--shadow-${segments.slice(1).join('-')}`;
  }
  if (type === 'number' && segments[0] === 'z-index') {
    return `--z-${segments.slice(1).join('-')}`;
  }
  if (type === 'duration' && segments[0] === 'animation') {
    return `--duration-${segments.slice(2).join('-')}`;
  }
  if (type === 'cubicBezier' && segments[0] === 'animation') {
    return `--ease-${segments.slice(2).join('-')}`;
  }
  return `--spacing-${segments.join('-')}`;
}

interface TokenFormatArgs {
  dictionary: { allTokens: ResolvedToken[] };
  file: { destination?: string };
  options?: Record<string, unknown> & {
    label?: string;
    guide?: BuildTokensOptions['guide'];
    outputReferences?: boolean;
  };
}

export type TokenFormat = (args: TokenFormatArgs) => Promise<string>;

/** Tailwind v4 `@theme` format: every token becomes a namespaced custom property. */
async function tailwindV4ThemeFormat(args: TokenFormatArgs): Promise<string> {
  const header = await fileHeader({ file: args.file as never, options: args.options as never });
  const lines = args.dictionary.allTokens.map((token) => {
    const type = token.$type ?? token.type ?? '';
    return `  ${themeName(type, token.path)}: ${String(tokenValue(token))};`;
  });
  return `${header}@theme {\n${lines.join('\n')}\n}\n`;
}

/**
 * Component-spec format: per-component Markdown tables of resolved token
 * values (state → token → value), grouped by component in dictionary order.
 */
async function componentSpecsFormat(args: TokenFormatArgs): Promise<string> {
  const header = await fileHeader({ file: args.file as never, options: args.options as never });
  const components = new Map<string, SdToken[]>();
  for (const token of args.dictionary.allTokens) {
    if (token.path[0] !== 'component') continue;
    const name = token.path[1] as string;
    const list = components.get(name) ?? [];
    list.push(token);
    components.set(name, list);
  }
  const sections: string[] = [
    `${header}# Component specifications\n\nTheme: ${args.options?.label ?? 'tokens'}\n`,
  ];
  for (const [name, tokens] of components) {
    const rows = tokens.map(
      (token) => `| ${token.path.slice(2).join('-')} | ${String(tokenValue(token))} |`,
    );
    sections.push(`## ${name}\n\n| Token | Value |\n|---|---|\n${rows.join('\n')}\n`);
  }
  sections.push(
    '## States\n\n' +
      'Button carries enabled, hover, focus, and disabled states; input carries enabled, focus, error, and disabled; card carries enabled and hover; ' +
      'table carries row-hover; badge, alert, dialog, avatar, and tooltip define surface, border, and typography tokens across light and dark themes. ' +
      'All foreground, background, and meaningful boundary pairs are contrast-gated by token-engine audit; disabled states are tokenized here but WCAG-exempt from the audit gate.\n',
  );
  sections.push(
    '## Composite patterns\n\n' +
      'Standard multi-component compositions binding components, layout, and semantic tokens:\n\n' +
      '### Form Field\n\n' +
      'Composition: Label (`typography.fontFamily`, `fontSize: 0.875rem`, `color: text.primary`) + Input (`component.input.*`) + Hint/Error text (`fontSize: 0.75rem`, `color: text.secondary` or `feedback.danger.text`). ' +
      'Layout: Vertical stack, `gap: layout.gap.xs` (0.25rem) between label and input, `gap: layout.gap.xs` before helper/error text.\n\n' +
      '### Card Section\n\n' +
      'Composition: Card Surface (`component.card.bg`, `radius.lg`, `border: border.default`) + Header (Title `fontSize: 1.25rem` + Subtitle `text.secondary`) + Body (`layout.gap.default`) + Footer actions (`component.button.*` primary/secondary). ' +
      'Layout: Inset padding `layout.inset.lg` (1.5rem), vertical stack `layout.gap.md` (1rem), action row `justify: flex-end`, `gap: layout.gap.sm` (0.5rem).\n\n' +
      '### Modal Shell\n\n' +
      'Composition: Backdrop Overlay (`bg.canvas` at 60% opacity) + Dialog Panel (`bg.raised`, `radius.lg`, `shadow.xl`) + Header (Title `fontSize: 1.5rem` + Close icon button) + Content area + Action footer (`button.bg` primary + secondary). ' +
      'Layout: Centered container `container.sm` (40rem max-width), panel padding `layout.inset.xl` (2rem), content gap `layout.gap.md` (1rem), sticky footer `layout.gap.sm` (0.5rem).\n',
  );
  return sections.join('\n');
}

/**
 * DESIGN.md format (Google Stitch): frontmatter rendered from the resolved
 * dictionary + spec guide data, then the 8 normative sections in Stitch
 * order. A derived view — token files remain the source of truth.
 */
async function designMdFormat(args: TokenFormatArgs): Promise<string> {
  const header = await fileHeader({ file: args.file as never, options: args.options as never });
  const guide = args.options?.guide;
  const label = args.options?.label ?? 'tokens';
  const name = guide?.name ?? label;
  const dict = new ResolvedDictionary(args.dictionary.allTokens);
  const values = dict.values;
  const hexOf = (value: string): string => {
    try {
      return oklchToHex(parseToOklch(value));
    } catch {
      return value;
    }
  };
  const primaryHex =
    guide?.primaryHex ?? hexOf(dict.require(SEMANTIC_ROLE_PATHS.ACTION_PRIMARY, 'design-md'));
  const secondaryHex =
    guide?.secondaryHex ?? hexOf(dict.require(SEMANTIC_ROLE_PATHS.BG_RAISED, 'design-md'));
  const overview =
    guide?.overview ??
    `Design system "${name}" (theme: ${label}), generated by token-engine-builder from the audited token tree. Token files are the source of truth; this document is a derived view.`;
  const description = (overview.split(/(?<=\.)\s/)[0] ?? overview).trim();
  const componentNames = [
    ...new Set(
      args.dictionary.allTokens
        .filter((token) => token.path[0] === 'component')
        .map((token) => token.path[1] as string),
    ),
  ];
  const lines = (prefix: string): string[] =>
    [...values.entries()]
      .filter(([path]) => path.startsWith(prefix))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, value]) => `- \`${path}\`: \`${value}\``);
  const typeRows = [...values.entries()]
    .filter(([path]) => path.startsWith('font-size.'))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, value]) => {
      const step = path.slice('font-size.'.length);
      return `| ${step} | ${value} | ${dict.optional(`line-height.${step}`, '1.5')} |`;
    });
  const dos = guide?.dos ?? [
    'Bind semantic and layout roles in components, not primitive steps.',
    'Run token-engine audit before token-engine build; ship only on a passing gate.',
  ];
  const donts = guide?.donts ?? [
    'Do not hand-edit generated files (tokens, CSS, this document) — they are provenance-manifest guarded.',
    'Do not introduce raw hex or pixel literals above the primitive tier.',
  ];
  const frontmatter = [
    '---',
    'version: "1"',
    `name: "${name}"`,
    `description: "${description.replaceAll('"', "'")}"`,
    'colors:',
    `  primary: "${primaryHex}"`,
    `  secondary: "${secondaryHex}"`,
    'typography:',
    `  fontSans: "${dict.require('font-family.sans', 'design-md')}"`,
    ...(guide?.scale === undefined ? [] : [`  scale: "${guide.scale}"`]),
    'rounded:',
    `  sm: "${dict.require('radius.sm', 'design-md')}"`,
    `  md: "${dict.require('radius.md', 'design-md')}"`,
    `  lg: "${dict.require('radius.lg', 'design-md')}"`,
    'spacing:',
    `  base: "${dict.require('spacing.1', 'design-md')}"`,
    ...(guide?.density === undefined ? [] : [`  density: "${guide.density}"`]),
    `components: [${componentNames.map((n) => `"${n}"`).join(', ')}]`,
    '---',
  ].join('\n');
  const sections = [
    `${header}${frontmatter}\n\n# ${name} Design Contract\n`,
    `## Overview\n\n${overview}\n`,
    `## Colors\n\n${lines('semantic.color.').join('\n')}\n`,
    `## Typography\n\nFont stack: \`${dict.require('font-family.sans', 'design-md')}\`\n\n| Step | Size | Line height |\n|---|---|---|\n${typeRows.join('\n')}\n`,
    `## Layout\n\n${[...lines('layout.'), ...lines('breakpoint.'), ...lines('container.'), ...lines('grid.')].join('\n')}\n`,
    `## Elevation & Depth\n\n${lines('shadow.').join('\n')}\n`,
    `## Shapes\n\n${lines('radius.').join('\n')}\n`,
    `## Components\n\n${componentNames.map((n) => `- ${n}`).join('\n')}\n\nComposite patterns:\n- Form Field: Input + Label + Hint/Error\n- Card Section: Surface + Header + Body + Actions\n- Modal Shell: Overlay + Dialog Panel + Header + Actions\n\nSee \`components.md\` for per-component state tables and composite pattern specs.\n`,
    `## Do's and Don'ts\n\n${dos.map((d) => `- Do: ${d}`).join('\n')}\n${donts.map((d) => `- Don't: ${d}`).join('\n')}\n`,
  ];
  return sections.join('\n');
}

const hexOfValue = (value: string): string | undefined => {
  try {
    return oklchToHex(parseToOklch(value));
  } catch {
    return undefined;
  }
};

export function buildVisualizerModel(
  dictionary: { allTokens: ResolvedToken[] },
  options: { label?: string; guide?: BuildTokensOptions['guide'] } = {},
): VisualizerModel {
  const label = options.label ?? 'tokens';
  const name = options.guide?.name ?? 'Design System';
  const dict = new ResolvedDictionary(dictionary.allTokens);

  // 1. Semantic color collection and reverse alias mapping
  const semanticTokens = dictionary.allTokens.filter(
    (t) => t.path[0] === 'semantic' && t.path[1] === 'color' && t.path.length >= 3,
  );
  const reverseMap = new Map<string, string[]>();
  const semanticsByGroup = new Map<
    string,
    Array<{ path: string; value: string; hex?: string | undefined; source?: string | undefined }>
  >();

  for (const t of semanticTokens) {
    const dottedPath = t.path.join('.');
    const rawVal = t.original?.$value ?? t.original?.value ?? t.$value ?? t.value;
    let source: string | undefined;
    if (typeof rawVal === 'string') {
      const match = /^\{([^}]+)\}$/.exec(rawVal.trim());
      if (match?.[1] !== undefined) {
        source = match[1];
        const list = reverseMap.get(source) ?? [];
        list.push(dottedPath);
        reverseMap.set(source, list);
      }
    }

    const group = t.path[2] as string;
    const value = String(tokenValue(t));
    const hex = hexOfValue(value);
    const list = semanticsByGroup.get(group) ?? [];
    list.push({ path: dottedPath, value, hex, source });
    semanticsByGroup.set(group, list);
  }

  const ORDERED_GROUPS = ['bg', 'text', 'action', 'border', 'feedback'];
  const allGroups = new Set(semanticsByGroup.keys());
  const sortedGroupKeys = [
    ...ORDERED_GROUPS.filter((g) => allGroups.has(g)),
    ...Array.from(allGroups).filter((g) => !ORDERED_GROUPS.includes(g)),
  ];
  const semantics = sortedGroupKeys.map((group) => ({
    group,
    roles: semanticsByGroup.get(group) ?? [],
  }));

  // 2. Color ramps
  const colorTokens = dictionary.allTokens.filter(
    (t) => t.path[0] === 'color' && t.path.length >= 3,
  );
  const rampsMap = new Map<
    string,
    Array<{
      step: string;
      value: string;
      hex?: string | undefined;
      semantics: string[];
    }>
  >();
  for (const t of colorTokens) {
    let group: string;
    let step: string;
    if (t.path.length === 3) {
      group = t.path[1] as string;
      step = t.path[2] as string;
    } else {
      group = `${t.path[1]}-${t.path[2]}`;
      step = t.path[t.path.length - 1] as string;
    }
    const value = String(tokenValue(t));
    const hex = hexOfValue(value);
    const tokenDotted = t.path.join('.');
    const mappedSemantics = reverseMap.get(tokenDotted) ?? [];

    const list = rampsMap.get(group) ?? [];
    list.push({ step, value, hex, semantics: mappedSemantics });
    rampsMap.set(group, list);
  }
  const ramps = Array.from(rampsMap.entries()).map(([group, steps]) => ({ group, steps }));

  // 3. Typography
  const typeStepsMap = new Map(TYPE_STEPS);
  const typeTokens = dictionary.allTokens.filter(
    (t) => t.path[0] === 'font-size' && t.path.length >= 2,
  );
  const stepsList = typeTokens.map((t) => {
    const step = t.path[1] as string;
    const fontSize = String(tokenValue(t));
    const lineHeight = dict.values.get(`line-height.${step}`);
    return { step, fontSize, lineHeight };
  });
  stepsList.sort((a, b) => {
    const orderA = typeStepsMap.get(a.step);
    const orderB = typeStepsMap.get(b.step);
    if (orderA !== undefined && orderB !== undefined) return orderA - orderB;
    if (orderA !== undefined) return -1;
    if (orderB !== undefined) return 1;
    return 0;
  });

  const weightTokens = dictionary.allTokens.filter(
    (t) => t.path[0] === 'font-weight' && t.path.length >= 2,
  );
  const weights = weightTokens.map((t) => ({
    name: t.path[1] as string,
    value: String(tokenValue(t)),
  }));

  const fontFamily = dict.optional('font-family.sans', 'system-ui, sans-serif');

  const typography = {
    fontFamily,
    steps: stepsList,
    weights,
  };

  const cssVars = {
    bg: dict.optional(SEMANTIC_ROLE_PATHS.BG_CANVAS, '#ffffff'),
    surface: dict.optional(SEMANTIC_ROLE_PATHS.BG_SURFACE, '#f8f9fa'),
    text: dict.optional(SEMANTIC_ROLE_PATHS.TEXT_PRIMARY, '#111827'),
    textMuted: dict.optional(SEMANTIC_ROLE_PATHS.TEXT_SECONDARY, '#6b7280'),
    primary: dict.optional(SEMANTIC_ROLE_PATHS.ACTION_PRIMARY, '#2563eb'),
    primaryText: dict.optional(SEMANTIC_ROLE_PATHS.ACTION_PRIMARY_TEXT, '#ffffff'),
    border: dict.optional(SEMANTIC_ROLE_PATHS.BORDER_DEFAULT, '#e5e7eb'),
    radius: dict.optional('radius.md', '8px'),
    font: fontFamily,
  };

  return { name, label, ramps, semantics, typography, cssVars };
}

async function visualizerHtmlFormat(args: TokenFormatArgs): Promise<string> {
  return renderVisualizerHtml(buildVisualizerModel(args.dictionary, args.options ?? {}));
}

function toIdentifier(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
  const camel = cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
  return /^[0-9]/.test(camel) ? `_${camel}` : camel;
}
function extractAllTokens(dictionary: unknown): SdToken[] {
  if (dictionary && typeof dictionary === 'object' && 'allTokens' in dictionary) {
    const list = dictionary.allTokens;
    if (Array.isArray(list)) return list as SdToken[];
  }
  return [];
}

async function cssVariablesFormat(args: TokenFormatArgs): Promise<string> {
  const header = await fileHeader({ file: args.file as never, options: args.options as never });
  const variables = formattedVariables({
    format: 'css',
    dictionary: args.dictionary as never,
    outputReferences: args.options?.outputReferences ?? false,
    usesDtcg: true,
  });
  const selector = (args.options?.selector as string | undefined) ?? ':root';
  return `${header}${selector} {\n${variables}\n}\n`;
}

const SCSS_ALIAS_ROOTS = new Set(['semantic', 'component', 'layout']);
const SCSS_LITERAL_ROOTS = new Set(['spacing', 'font-size', 'radius', 'rhythm']);

/**
 * Sass bridge: semantic/component/layout variables forward their CSS variables,
 * while primitive scale literals keep the authored unit (px), so existing
 * `$spacing-*` arithmetic keeps working.
 */
async function scssAliasesFormat(args: TokenFormatArgs): Promise<string> {
  const lines = ['// Generated by token-engine build — edit tokens/**, not this file.', ''];
  for (const token of extractAllTokens(args.dictionary)) {
    const root = token.path[0];
    if (root !== undefined && SCSS_ALIAS_ROOTS.has(root)) {
      lines.push(`$${token.name}: var(--${token.name});`);
    } else if (root !== undefined && SCSS_LITERAL_ROOTS.has(root)) {
      const original = token.original as { $value?: unknown; value?: unknown } | undefined;
      const raw = original?.$value ?? original?.value ?? tokenValue(token);
      lines.push(`$${token.name}: ${dimensionToCss(raw)};`);
    }
  }
  lines.push('');
  return lines.join('\n');
}

async function javascriptEsmFormat(args: TokenFormatArgs): Promise<string> {
  const header = await fileHeader({ file: args.file as never, options: args.options as never });
  const allTokens = extractAllTokens(args.dictionary);
  const entries: Array<{ id: string; value: string }> = [];
  const seen = new Set<string>();
  for (const token of allTokens) {
    const id = toIdentifier(token.name);
    if (seen.has(id)) continue;
    seen.add(id);
    const value = String(token.value ?? token.$value ?? '');
    entries.push({ id, value });
  }

  const lines = [header];
  for (const entry of entries) {
    lines.push(`export const ${entry.id} = ${JSON.stringify(entry.value)};`);
  }
  lines.push('');
  lines.push('export const tokens = {');
  for (const entry of entries) {
    lines.push(`  ${entry.id},`);
  }
  lines.push('};');
  lines.push('export default tokens;');

  const themes = args.options?.themes as Record<string, Record<string, string>> | undefined;
  if (themes && Object.keys(themes).length > 0) {
    lines.push('');
    lines.push(`export const themes = ${JSON.stringify(themes, null, 2)};`);
  }
  lines.push('');
  return lines.join('\n');
}

async function typescriptDeclarationsFormat(args: TokenFormatArgs): Promise<string> {
  const header = await fileHeader({ file: args.file as never, options: args.options as never });
  const allTokens = extractAllTokens(args.dictionary);
  const entries: Array<{ id: string }> = [];
  const seen = new Set<string>();
  for (const token of allTokens) {
    const id = toIdentifier(token.name);
    if (seen.has(id)) continue;
    seen.add(id);
    entries.push({ id });
  }

  const lines = [header];
  for (const entry of entries) {
    lines.push(`export declare const ${entry.id}: string;`);
  }
  lines.push('');
  lines.push('export declare const tokens: {');
  for (const entry of entries) {
    lines.push(`  ${entry.id}: string;`);
  }
  lines.push('};');
  lines.push('export default tokens;');

  const themes = args.options?.themes as Record<string, Record<string, string>> | undefined;
  if (themes && Object.keys(themes).length > 0) {
    lines.push('');
    lines.push('export declare const themes: {');
    for (const themeKey of Object.keys(themes)) {
      lines.push(`  ${toIdentifier(themeKey)}: Record<string, string>;`);
    }
    lines.push('};');
  }
  lines.push('');
  return lines.join('\n');
}

/**
 * Compile DTCG token sources into `tokens.css` (`:root` custom properties)
 * and `theme.css` (Tailwind v4 `@theme`) under `options.outDir`.
 */
/** Shared Style Dictionary hooks (transforms + formats) for every output. */
function engineHooks() {
  return {
    transforms: {
      'color/oklch': oklchTransform as never,
      'dimension/rem': dimensionRemTransform as never,
      'duration/css': durationCssTransform as never,
      'cubicBezier/css': cubicBezierCssTransform as never,
      'shadow/css': shadowCssTransform as never,
    },
    transformGroups: {
      'token-engine/css': [
        'attribute/cti',
        'name/kebab',
        'color/oklch',
        'dimension/rem',
        'duration/css',
        'cubicBezier/css',
        'shadow/css',
      ],
    },
    formats: {
      // SD types its own format signature; FORMATS is checked at the TokenFormat boundary.
      'token-engine/css-variables': cssVariablesFormat as never,
      'token-engine/scss-aliases': scssAliasesFormat as never,
      'token-engine/javascript-esm': javascriptEsmFormat as never,
      'token-engine/typescript-declarations': typescriptDeclarationsFormat as never,
      'tailwind/v4-theme': tailwindV4ThemeFormat as never,
      'token-engine/component-specs': componentSpecsFormat as never,
      'design-md/stitch': designMdFormat as never,
      'token-engine/visualizer': visualizerHtmlFormat as never,
    },
  };
}

export interface CompileCssDictionaryOptions {
  /** DTCG token tree (JsonObject). */
  tokens: JsonObject;
  /** CSS selector the variables are scoped under. */
  selector: string;
  /** CSS custom-property prefix (SD platform prefix). */
  prefix?: string | undefined;
  /** Preserve aliases as `var(--...)` references (default true). */
  outputReferences?: boolean | undefined;
  /** Preserve authored dimension units instead of normalizing to rem (default false). */
  preserveUnits?: boolean | undefined;
  /** Canonical dot path → full CSS custom-property name (`--...`). */
  cssNames: Record<string, string>;
  /** When set, only these canonical dot paths are emitted. */
  filterPaths?: readonly string[] | undefined;
}

export interface CompileCssDictionaryResult {
  css: string;
  /** Style Dictionary resolved dictionary entries (transformed, sorted by path). */
  tokens: ResolvedToken[];
}

/** Recursively sort object keys for deterministic dictionary output. */
function sortTree(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortTree);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortTree((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

/**
 * Narrow CSS compilation seam: resolve + format a DTCG tree to scoped CSS
 * custom properties in memory, without touching the filesystem or the
 * managed `buildTokens` output set/defaults.
 */
export async function compileCssDictionary(
  options: CompileCssDictionaryOptions,
): Promise<CompileCssDictionaryResult> {
  const { selector, prefix, cssNames } = options;
  const outputReferences = options.outputReferences ?? true;
  const preserveUnits = options.preserveUnits ?? false;
  const filterSet =
    options.filterPaths === undefined ? undefined : new Set(options.filterPaths);
  const nameTransform = {
    name: 'workbench/css-name',
    type: 'name' as const,
    transform: (token: SdToken) => {
      const mapped = cssNames[token.path.join('.')];
      if (mapped !== undefined) return mapped.replace(/^--/, '');
      return token.name;
    },
  };
  const base = engineHooks();
  const dimensionName = preserveUnits ? 'dimension/preserve' : 'dimension/rem';
  const hooks = {
    transforms: {
      ...base.transforms,
      [dimensionName]: (preserveUnits
        ? dimensionPreserveTransform
        : dimensionRemTransform) as never,
      'fontFamily/css': fontFamilyCssTransform as never,
      'fontWeight/css': fontWeightCssTransform as never,
      'workbench/css-name': nameTransform as never,
    },
    transformGroups: {
      'workbench/css': [
        'attribute/cti',
        'workbench/css-name',
        'color/oklch',
        dimensionName,
        'duration/css',
        'cubicBezier/css',
        'shadow/css',
        'fontFamily/css',
        'fontWeight/css',
      ],
    },
    formats: base.formats,
  };
  const sd = new StyleDictionary({
    tokens: sortTree(options.tokens) as never,
    hooks: hooks as never,
    log: { verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'workbench/css',
        buildPath: '',
        ...(prefix === undefined ? {} : { prefix }),
        files: [
          {
            format: 'token-engine/css-variables',
            filter: filterSet
              ? ((token: SdToken) => filterSet.has(token.path.join('.'))) as never
              : undefined,
            options: { selector, outputReferences, showFileHeader: false },
          },
        ],
      },
    },
  } as never);
  const dictionary = await sd.getPlatformTokens('css');
  const formatted = await sd.formatPlatform('css');
  const output = formatted.find((entry) => typeof entry.output === 'string')?.output;
  if (typeof output !== 'string') {
    throw new Error('compileCssDictionary: Style Dictionary produced no CSS output');
  }
  const tokens = extractAllTokens(dictionary);
  tokens.sort((a, b) => a.path.join('.').localeCompare(b.path.join('.')));
  return { css: output, tokens };
}

export type ArtifactName =
  | 'tokens.css'
  | 'tokens.scss'
  | 'tokens.js'
  | 'tokens.d.ts'
  | 'theme.css'
  | 'components.md'
  | 'DESIGN.md'
  | 'visualizer.html';

export interface ArtifactSpec {
  name: ArtifactName;
  format: string;
  category?: 'css' | 'ts';
  /** Only emitted when `BuildTokensOptions.visualizer` is true. */
  optional?: true;
  options?: (options: BuildTokensOptions) => Record<string, unknown>;
}

export const ARTIFACTS: readonly ArtifactSpec[] = [
  {
    name: 'tokens.css',
    format: 'token-engine/css-variables',
    category: 'css',
    options: (options) => ({ selector: options.selector ?? ':root' }),
  },
  {
    name: 'tokens.scss',
    format: 'token-engine/scss-aliases',
    category: 'css',
  },
  {
    name: 'tokens.js',
    format: 'token-engine/javascript-esm',
    category: 'ts',
    options: (options) => ({ themes: options.themeDictionaries }),
  },
  {
    name: 'tokens.d.ts',
    format: 'token-engine/typescript-declarations',
    category: 'ts',
    options: (options) => ({ themes: options.themeDictionaries }),
  },
  { name: 'theme.css', format: 'tailwind/v4-theme', category: 'css' },
  {
    name: 'components.md',
    format: 'token-engine/component-specs',
    category: 'css',
    options: (options) => ({ label: options.label ?? 'tokens' }),
  },
  {
    name: 'DESIGN.md',
    format: 'design-md/stitch',
    category: 'css',
    options: (options) => ({ label: options.label ?? 'tokens', guide: options.guide }),
  },
  {
    name: 'visualizer.html',
    format: 'token-engine/visualizer',
    category: 'css',
    optional: true,
    options: (options) => ({ label: options.label ?? 'tokens', guide: options.guide }),
  },
];

/** Every known output, including conditional ones; used by overwrite guards. */
export const ARTIFACT_NAMES: readonly ArtifactName[] = ARTIFACTS.map((artifact) => artifact.name);

/** Emitted outputs for this build, in manifest order. */
export function artifactNames(
  options: { visualizer?: boolean | undefined; format?: 'all' | 'css' | 'ts' | undefined } = {},
): ArtifactName[] {
  const targetCategory = options.format && options.format !== 'all' ? options.format : undefined;
  return ARTIFACTS.filter((artifact) => {
    if (artifact.optional === true && options.visualizer !== true) return false;
    if (targetCategory !== undefined && artifact.category !== targetCategory) return false;
    return true;
  }).map((artifact) => artifact.name);
}

export interface CompiledOutputs {
  /** Artifact file name → build path, in manifest order. */
  artifacts: Record<string, string>;
}

interface EngineFile {
  destination: string;
  format: string;
  options?: Record<string, unknown>;
}

function createEngine(
  tokens: JsonObject,
  files: EngineFile[],
  options: { buildPath?: string; prefix?: string; silent?: boolean | undefined } = {},
): StyleDictionary {
  return new StyleDictionary({
    tokens: tokens as never,
    hooks: engineHooks(),
    ...(options.silent ? { log: { verbosity: 'silent' } } : {}),
    platforms: {
      css: {
        transformGroup: 'token-engine/css',
        buildPath: options.buildPath ?? '',
        ...(options.prefix === undefined ? {} : { prefix: options.prefix }),
        ...(options.silent === true ? { log: { verbosity: 'silent' as const } } : {}),
        files,
      },
    },
  });
}

export function guideFromSpec(spec: StyleSpec): NonNullable<BuildTokensOptions['guide']> {
  const primary = spec.palette.find((entry) => entry.role === 'primary');
  const secondary = spec.palette.find((entry) => entry.role === 'secondary');
  return {
    name: spec.name,
    ...(spec.guide?.overview === undefined ? {} : { overview: spec.guide.overview }),
    ...(spec.guide?.dos === undefined ? {} : { dos: spec.guide.dos }),
    ...(spec.guide?.donts === undefined ? {} : { donts: spec.guide.donts }),
    ...(primary === undefined ? {} : { primaryHex: oklchToHex(clampToSrgb(primary.anchor)) }),
    ...(secondary === undefined ? {} : { secondaryHex: oklchToHex(clampToSrgb(secondary.anchor)) }),
    scale: spec.typography.ratio,
    density: spec.density,
  };
}

export function verifyGeneratedFiles(input: {
  css: string;
  theme: string;
  design?: string | undefined;
  expectedPrimaryHex?: string | undefined;
}): string[] {
  const problems: string[] = [];
  if (!input.css.includes('oklch(')) problems.push('tokens.css carries no oklch() values');
  if (!/@theme\b/.test(input.theme)) problems.push('theme.css has no @theme block');
  if (!/color-/.test(input.theme)) problems.push('theme.css has no --color-* entries');
  if (input.design !== undefined && input.expectedPrimaryHex !== undefined) {
    const match = /^ {2}primary: "([^"]+)"/m.exec(input.design);
    if (!match || match[1]?.toLowerCase() !== input.expectedPrimaryHex.toLowerCase()) {
      problems.push(
        `DESIGN.md primary ${match?.[1] ?? 'missing'} ≠ spec anchor ${input.expectedPrimaryHex}`,
      );
    }
  }
  return problems;
}

export async function buildTokens(options: BuildTokensOptions): Promise<CompiledOutputs> {
  const buildPath = options.outDir.endsWith('/') ? options.outDir : `${options.outDir}/`;
  const sd = createEngine(
    options.tokens,
    ARTIFACTS.filter((artifact) => {
      if (artifact.optional === true && options.visualizer !== true) return false;
      if (options.format && options.format !== 'all' && artifact.category !== options.format) {
        return false;
      }
      return true;
    }).map(
      (artifact) => ({
        destination: artifact.name,
        format: artifact.format,
        ...(artifact.options === undefined ? {} : { options: artifact.options(options) }),
      }),
    ),
    { buildPath, ...(options.prefix === undefined ? {} : { prefix: options.prefix }), silent: options.silent },
  );
  await sd.buildAllPlatforms();
  const artifacts = Object.fromEntries(
    artifactNames(options).map((name) => [name, `${buildPath}${name}`]),
  );
  return { artifacts };
}

export function themeSelector(themeName: string, baseSelector: string): string {
  const parts = baseSelector.split(',').map((p) => p.trim());
  const scopedParts = parts.map((part) => {
    if (part === ':root') return `[data-theme="${themeName}"]`;
    if (part === ':host') return `:host([data-theme="${themeName}"])`;
    if (part.startsWith(':host(')) return `:host([data-theme="${themeName}"])`;
    return `[data-theme="${themeName}"] ${part}, ${part}[data-theme="${themeName}"]`;
  });
  return scopedParts.join(', ');
}

export interface BuildMultiThemeOptions {
  tokensDir: string;
  themes: string[];
  defaultTheme?: string | undefined;
  outDir: string;
  prefix?: string | undefined;
  selector?: string | undefined;
  format?: 'all' | 'css' | 'ts' | undefined;
  guide?: BuildTokensOptions['guide'] | undefined;
  visualizer?: boolean | undefined;
  silent?: boolean | undefined;
}

export async function buildMultiThemeTokens(
  options: BuildMultiThemeOptions,
): Promise<CompiledOutputs> {
  const defaultTheme =
    options.defaultTheme ??
    (options.themes.includes('light') ? 'light' : (options.themes[0] ?? 'light'));
  const buildPath = options.outDir.endsWith('/') ? options.outDir : `${options.outDir}/`;
  const themeDictionaries: Record<string, Record<string, string>> = {};
  const themeRawTokens: Record<string, SdToken[]> = {};
  const perThemeArtifacts: Record<string, string> = {};
  const trees = new Map<string, ReturnType<typeof loadTokenTree>>();
  const cache = new Map<string, unknown>();

  for (const t of options.themes) {
    const tree = loadTokenTree(options.tokensDir, { theme: t, cache });
    trees.set(t, tree);
    const merged = tree.merged;
    const perThemeFiles: EngineFile[] = [
      {
        destination: `tokens.${t}.css`,
        format: 'token-engine/css-variables',
        options: { selector: options.selector ?? ':root' },
      },
      {
        destination: `theme.${t}.css`,
        format: 'tailwind/v4-theme',
      },
    ];
    const themeEngine = createEngine(merged, perThemeFiles, {
      buildPath,
      ...(options.prefix === undefined ? {} : { prefix: options.prefix }),
      silent: options.silent,
    });
    await themeEngine.buildAllPlatforms();
    perThemeArtifacts[`tokens.${t}.css`] = `${buildPath}tokens.${t}.css`;
    perThemeArtifacts[`theme.${t}.css`] = `${buildPath}theme.${t}.css`;

    const dict = await themeEngine.getPlatformTokens('css');
    const rawTokens = extractAllTokens(dict);
    themeRawTokens[t] = rawTokens;
    const dictMap: Record<string, string> = {};
    for (const tok of rawTokens) {
      dictMap[toIdentifier(tok.name)] = String(tok.value ?? tok.$value ?? '');
    }
    themeDictionaries[t] = dictMap;
  }

  const defaultTree =
    trees.get(defaultTheme) ??
    loadTokenTree(options.tokensDir, { theme: defaultTheme, cache });
  const defaultOutputs = await buildTokens({
    tokens: defaultTree.merged,
    outDir: options.outDir,
    label: defaultTheme,
    themeDictionaries,
    ...(options.prefix === undefined ? {} : { prefix: options.prefix }),
    ...(options.selector === undefined ? {} : { selector: options.selector }),
    ...(options.format === undefined ? {} : { format: options.format }),
    ...(options.guide === undefined ? {} : { guide: options.guide }),
    ...(options.visualizer === undefined ? {} : { visualizer: options.visualizer }),
    ...(options.silent === undefined ? {} : { silent: options.silent }),
  });

  const tokensCssPath = `${buildPath}tokens.css`;
  if (existsSync(tokensCssPath)) {
    let tokensCss = readFileSync(tokensCssPath, 'utf8');
    const baseSelector = options.selector ?? ':root';
    const defaultTokens = themeDictionaries[defaultTheme] ?? {};

    for (const t of options.themes) {
      if (t === defaultTheme) continue;
      const thisThemeTokens = themeDictionaries[t] ?? {};
      const changedTokens: Array<{ name: string; value: string }> = [];
      for (const tok of themeRawTokens[t] ?? []) {
        const id = toIdentifier(tok.name);
        if (thisThemeTokens[id] !== defaultTokens[id]) {
          const varName = options.prefix ? `--${options.prefix}-${tok.name}` : `--${tok.name}`;
          changedTokens.push({ name: varName, value: String(tok.value ?? tok.$value ?? '') });
        }
      }
      if (changedTokens.length === 0) continue;

      const varLines = changedTokens.map((c) => `  ${c.name}: ${c.value};`).join('\n');
      const scopedSel = themeSelector(t, baseSelector);

      if (t === 'dark') {
        tokensCss += `\n/* Dark theme automatic media query override */\n@media (prefers-color-scheme: dark) {\n  ${baseSelector} {\n${varLines}\n  }\n}\n`;
        tokensCss += `\n/* Dark theme data-theme override */\n${scopedSel} {\n${varLines}\n}\n`;
      } else {
        tokensCss += `\n/* [data-theme="${t}"] override */\n${scopedSel} {\n${varLines}\n}\n`;
      }
    }
    writeFileSync(tokensCssPath, tokensCss, 'utf8');
  }

  return {
    artifacts: {
      ...defaultOutputs.artifacts,
      ...perThemeArtifacts,
    },
  };
}

/** Load one theme's resolved tokens (UI profiles): raw tokens + path → value map. */
export async function loadThemeTokens(
  tokensDir: string,
  theme: string,
): Promise<ResolvedDictionary> {
  const merged = loadTokenTree(tokensDir, { theme }).merged;
  const sd = createEngine(merged, [
    { destination: 'tokens.css', format: 'token-engine/css-variables' },
  ]);
  const dictionary = (await sd.getPlatformTokens('css')) as unknown as { allTokens: SdToken[] };
  return new ResolvedDictionary(dictionary.allTokens);
}
