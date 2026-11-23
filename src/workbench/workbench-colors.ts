/**
 * Portable browser-safe workbench color helpers (internal authoring SDK).
 *
 * `calculateOklchRamp` (linear lightness, constant chroma, for session
 * trials) is intentionally separate from the engine's tapered `buildRamp`
 * in `../shared/colors.ts`.
 */
import { contrastWCAG21, serialize, sRGB, to } from 'colorjs.io/fn';
import {
  clampToSrgb,
  formatOklch,
  FULL_RAMP_STEPS,
  isInSrgb,
  oklchToHex,
  parseToOklch,
} from '../shared/colors.js';
import type { OklchColor } from '../shared/types.js';

export { dtcgToOklch, FULL_RAMP_STEPS, isInSrgb } from '../shared/colors.js';

export interface InspectedColor {
  hex: string;
  oklch: string;
  rgb: string;
  alpha: number;
}
export type ColorFormat = 'hex' | 'oklch' | 'rgb';

export interface ContrastStatus {
  ratio: number;
  aa: boolean;
  aaa: boolean;
}

function parseOpaque(css: string): OklchColor {
  const color = parseToOklch(css);
  if (color.alpha !== 1) {
    throw new RangeError('Contrast requires opaque colors');
  }
  return color;
}

export function inspectColor(css: string): InspectedColor {
  return {
    hex: formatColor(css, 'hex'),
    oklch: formatColor(css, 'oklch'),
    rgb: formatColor(css, 'rgb'),
    alpha: parseToOklch(css).alpha ?? 1,
  };
}

export function formatColor(css: string, format: ColorFormat = 'hex'): string {
  if (format !== 'hex' && format !== 'oklch' && format !== 'rgb') {
    throw new RangeError(`Unknown color format: ${String(format)}`);
  }
  const color = parseToOklch(css);
  if (format === 'hex') return oklchToHex(color);
  if (format === 'oklch') return formatOklch(color);
  return serialize(
    to(
      {
        spaceId: 'oklch',
        coords: [color.l, color.c, color.h] as [number, number, number],
        alpha: color.alpha ?? 1,
      },
      sRGB,
    ),
    { format: 'rgb' },
  );
}

function trimRampNumber(value: number, decimals: number): string {
  let text = value.toFixed(decimals);
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
  if (Number(text) === 0) text = '0';
  return text;
}

export function formatRampLabel(css: string, format: ColorFormat = 'hex'): string {
  if (format !== 'hex' && format !== 'oklch' && format !== 'rgb') {
    throw new RangeError(`Unknown color format: ${String(format)}`);
  }
  const color = parseToOklch(css);
  const alpha = color.alpha ?? 1;
  const alphaSuffix = alpha < 1 ? ` / ${trimRampNumber(alpha * 100, 1)}%` : '';
  if (format === 'hex') return oklchToHex(color).toUpperCase();
  if (format === 'rgb') {
    const [r, g, b] = to(
      { spaceId: 'oklch', coords: [color.l, color.c, color.h] as [number, number, number], alpha },
      sRGB,
    ).coords as [number, number, number];
    const channel = (value: number) => Math.min(255, Math.max(0, Math.round(value * 255)));
    return `${channel(r)} ${channel(g)} ${channel(b)}${alphaSuffix}`;
  }
  const lightness = trimRampNumber(color.l * 100, 1);
  const chroma = trimRampNumber(color.c, 3);
  let hue = color.c < 0.0005 ? 0 : ((color.h % 360) + 360) % 360;
  if (trimRampNumber(hue, 1) === '360') hue = 0;
  return `${lightness}% ${chroma} ${trimRampNumber(hue, 1)}°${alphaSuffix}`;
}

export function contrastStatus(foreground: string, background: string): ContrastStatus {
  const fg = parseOpaque(foreground);
  const bg = parseOpaque(background);
  const ratio = contrastWCAG21(
    { spaceId: 'oklch', coords: [fg.l, fg.c, fg.h], alpha: 1 },
    { spaceId: 'oklch', coords: [bg.l, bg.c, bg.h], alpha: 1 },
  );
  return { ratio, aa: ratio >= 4.5, aaa: ratio >= 7 };
}

export interface CalculatedRampStop {
  step: number;
  source: OklchColor;
  effective: OklchColor;
  css: string;
  hex: string;
  clamped: boolean;
  inSrgb: boolean;
}

export interface OklchRampOptions {
  lightnessMin: number;
  lightnessMax: number;
  clampSrgb: boolean;
  baseStep?: number;
}

export interface RampBase {
  base: number | null;
  error: string;
}

/** Recorded base step of a ramp family from a root element's dataset; 500 when unrecorded. */
export function rampBaseOf(
  dataset: Readonly<Record<string, string | undefined>> | undefined,
  family: string,
): RampBase {
  const raw = dataset?.[`rampBase${family.charAt(0).toUpperCase()}${family.slice(1)}`];
  if (raw === undefined || raw === '') return { base: 500, error: '' };
  const base = Number(raw);
  if (!Number.isInteger(base) || !FULL_RAMP_STEPS.includes(base as never))
    return {
      base: null,
      error: `Invalid recorded base step ${raw} for family ${family}; no step highlighted`,
    };
  return { base, error: '' };
}

export function calculateOklchRamp(
  anchor: OklchColor,
  options: OklchRampOptions,
): CalculatedRampStop[] {
  const { lightnessMin, lightnessMax, clampSrgb, baseStep = 500 } = options;
  const finite = (value: number, name: string): void => {
    if (typeof value !== 'number' || !Number.isFinite(value))
      throw new RangeError(`${name} must be a finite number`);
  };
  finite(anchor.l, 'anchor.l');
  finite(anchor.c, 'anchor.c');
  finite(anchor.h, 'anchor.h');
  finite(anchor.alpha ?? 1, 'anchor.alpha');
  if (anchor.l < 0 || anchor.l > 1) throw new RangeError('anchor.l must be between 0 and 1');
  if (anchor.c < 0) throw new RangeError('anchor.c must be >= 0');
  const alpha = anchor.alpha ?? 1;
  if (alpha < 0 || alpha > 1) throw new RangeError('anchor.alpha must be between 0 and 1');
  finite(lightnessMin, 'lightnessMin');
  finite(lightnessMax, 'lightnessMax');
  if (lightnessMin < 0 || lightnessMax > 1)
    throw new RangeError('lightness endpoints must be between 0 and 1');
  if (!(lightnessMin < anchor.l && anchor.l < lightnessMax))
    throw new RangeError('lightnessMin must be below anchor.l and lightnessMax above it');
  if (!FULL_RAMP_STEPS.includes(baseStep as never))
    throw new RangeError(`baseStep must be an interior ramp step, not ${baseStep}`);
  if (baseStep === 50 || baseStep === 950)
    throw new RangeError(`Boundary base step ${baseStep} is unsupported for anchored ramps`);
  const hue = ((anchor.h % 360) + 360) % 360;
  const baseIndex = FULL_RAMP_STEPS.indexOf(baseStep as never);
  return FULL_RAMP_STEPS.map((step, index) => {
    let lightness: number;
    if (index <= baseIndex)
      lightness =
        index === baseIndex
          ? anchor.l
          : anchor.l + ((lightnessMax - anchor.l) * (baseIndex - index)) / baseIndex;
    else
      lightness =
        anchor.l -
        ((anchor.l - lightnessMin) * (index - baseIndex)) /
          (FULL_RAMP_STEPS.length - 1 - baseIndex);
    const source: OklchColor = { l: lightness, c: anchor.c, h: hue, alpha };
    const effective = clampSrgb ? clampToSrgb(source) : { ...source };
    const selected = clampSrgb ? effective : source;
    return {
      step,
      source,
      effective,
      css: formatOklch(selected),
      hex: oklchToHex(selected).toUpperCase(),
      clamped: effective.c < source.c - 1e-9,
      inSrgb: isInSrgb(selected),
    };
  });
}
