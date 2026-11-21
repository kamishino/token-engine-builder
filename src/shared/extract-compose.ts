/**
 * extract-compose — Extraction evidence model and candidate spec composition:
 * candidate ranking, Tailwind colour-role classification, and
 * ExtractionEvidence → StyleSpec.
 */
import { DEFAULT_MIN_RATIO } from './audit-policy.js';
import { COLOR_NAME_PREFIXES, nearestColorName } from './color-names.js';
import { buildHarmony, parseToOklch } from './colors.js';
import type { OklchColor, StyleSpec } from './types.js';

export interface DesignFrontmatter {
  primary?: string;
  secondary?: string;
  fontSans?: string;
  scale?: number;
  rounded?: { sm: number; md: number; lg: number };
  density?: string;
  components: string[];
  source: string;
}

export interface ColorCandidate {
  color: OklchColor;
  score: number;
  count: number;
  source: string;
  name: string;
}

export interface ExtractionEvidence {
  candidates: ColorCandidate[];
  tailwindColors: Map<string, { role: string; color: OklchColor }>;
  fontFamily?: string;
  radiusCounts: Map<number, number>;
  frontmatter?: DesignFrontmatter;
  projectName: string;
}

export interface ComposedSpec {
  spec: StyleSpec;
  notes: string[];
}

export type ColorRole = 'primary' | 'secondary' | 'accent';

/** Classify a Tailwind colour name (v3 config key or v4 custom-property name) into a palette role. */
export function roleForColorName(name: string): ColorRole | undefined {
  const normalized = name
    .toLowerCase()
    .replace(/^--/, '')
    .replace(/^color-/, '')
    .replace(/-\d+$/, '');
  if (normalized === 'primary' || normalized === 'brand') return 'primary';
  if (normalized === 'secondary') return 'secondary';
  if (normalized === 'accent') return 'accent';
  return undefined;
}

export function rememberRole(
  role: ColorRole,
  color: OklchColor,
  map: Map<string, { role: string; color: OklchColor }>,
): void {
  if (!map.has(role)) map.set(role, { role, color });
}

/** Aggregate candidate weight: score + 2× occurrence count. */
export function candidateWeight(candidate: ColorCandidate): number {
  return candidate.score + candidate.count * 2;
}

/** Rank candidates by weight: highest first. */
export function rankCandidates(candidates: Iterable<ColorCandidate>): ColorCandidate[] {
  return [...candidates].sort((a, b) => candidateWeight(b) - candidateWeight(a));
}

export function composeStyleSpec(evidence: ExtractionEvidence): ComposedSpec | null {
  const ranked = rankCandidates(evidence.candidates);
  const top = ranked[0];
  const designFrontmatter = evidence.frontmatter;
  if (top === undefined && designFrontmatter?.primary === undefined) {
    return null;
  }

  function toAnchor(color: OklchColor): OklchColor {
    return {
      l: Number(color.l.toFixed(4)),
      c: Number(color.c.toFixed(4)),
      h: Number(color.h.toFixed(2)),
      alpha: 1,
    };
  }

  const notes: string[] = [];
  let fmPrimary: OklchColor | undefined;
  let fmSecondary: OklchColor | undefined;
  if (designFrontmatter !== undefined) {
    try {
      if (designFrontmatter.primary !== undefined)
        fmPrimary = toAnchor(parseToOklch(designFrontmatter.primary));
      if (designFrontmatter.secondary !== undefined)
        fmSecondary = toAnchor(parseToOklch(designFrontmatter.secondary));
    } catch {
      fmPrimary = undefined;
      fmSecondary = undefined;
    }
    if (fmPrimary !== undefined) {
      notes.push(
        `frontmatter: colors.primary (${designFrontmatter.primary}) from ${designFrontmatter.source}`,
      );
      if (fmSecondary !== undefined)
        notes.push(`frontmatter: colors.secondary (${designFrontmatter.secondary})`);
      if (designFrontmatter.components.length > 0)
        notes.push(
          `frontmatter: components noted, not ingested (${designFrontmatter.components.join(', ')})`,
        );
    }
  }

  const radiusMd = [...evidence.radiusCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 8;
  const primaryCand = evidence.tailwindColors.get('primary')?.color;
  const secondaryCand = evidence.tailwindColors.get('secondary')?.color;
  const accentCand = evidence.tailwindColors.get('accent')?.color;
  const anchor: OklchColor =
    fmPrimary ?? (primaryCand ? toAnchor(primaryCand) : toAnchor((top as ColorCandidate).color));
  const resolvedSecondary: OklchColor | undefined =
    fmSecondary ?? (secondaryCand ? toAnchor(secondaryCand) : undefined);
  const resolvedAccent: OklchColor | undefined = accentCand ? toAnchor(accentCand) : undefined;
  const usedNames = new Set<string>();
  const PREFIXES = COLOR_NAME_PREFIXES;
  function uniqueName(color: OklchColor): string {
    const base = nearestColorName(color);
    if (!usedNames.has(base)) {
      usedNames.add(base);
      return base;
    }
    for (const prefix of PREFIXES) {
      const candidate = `${prefix}-${base}`;
      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }
    let counter = 2;
    while (usedNames.has(`${base}-${counter}`)) {
      counter++;
    }
    const fallback = `${base}-${counter}`;
    usedNames.add(fallback);
    return fallback;
  }

  type PaletteEntry = StyleSpec['palette'][number];
  const palette: PaletteEntry[] = [{ role: 'primary', name: uniqueName(anchor), anchor }];
  if (resolvedSecondary !== undefined)
    palette.push({
      role: 'secondary',
      name: uniqueName(resolvedSecondary),
      anchor: resolvedSecondary,
    });
  if (resolvedAccent !== undefined && palette.length < 3) {
    palette.push({
      role: 'accent',
      name: uniqueName(resolvedAccent),
      anchor: resolvedAccent,
    });
  }
  let usedHarmony = false;
  for (const derivedColor of buildHarmony(anchor, 'analogous')) {
    if (palette.length >= 3) break;
    usedHarmony = true;
    palette.push({
      role: palette.length === 1 ? 'secondary' : 'accent',
      name: uniqueName(derivedColor),
      anchor: derivedColor,
    });
  }

  const spec: StyleSpec = {
    name: evidence.projectName,
    ...(usedHarmony ? { harmony: 'analogous' as const } : {}),
    palette,
    rampSteps: 11,
    neutralHue: anchor.h,
    neutralChroma: 0.012,
    typography: {
      fontFamily:
        designFrontmatter?.fontSans ?? evidence.fontFamily ?? 'Inter, system-ui, sans-serif',
      baseSizePx: 16,
      ratio: designFrontmatter?.scale ?? 1.25,
    },
    spacingBasePx: 4,
    density:
      designFrontmatter?.density === 'compact' || designFrontmatter?.density === 'comfortable'
        ? designFrontmatter.density
        : 'comfortable',
    radius:
      designFrontmatter?.rounded === undefined
        ? {
            sm: Math.max(0, Math.round(radiusMd / 2)),
            md: Math.round(radiusMd),
            lg: Math.round(radiusMd * 2),
            full: 9999,
          }
        : { ...designFrontmatter.rounded, full: 9999 },
    targets: { minWcagRatio: DEFAULT_MIN_RATIO },
  };

  return { spec, notes };
}
