import { ColorSpace, contrastWCAG21, OKLCH, serialize, sRGB, to } from 'colorjs.io/fn';
import {
  buildFeedbackColors,
  buildRamp,
  formatOklch,
  oklchToHex,
  parseToOklch,
} from '../../../shared/colors.js';
import type { FeedbackRole, OklchColor, RampStepCount } from '../../../shared/types.js';

export { calculateGrid } from '../../../shared/workbench-grid.js';
export type { GridGeometry } from '../../../shared/workbench-grid.js';

 export interface InspectedColor {
   hex: string;
   oklch: string;
   rgb: string;
   alpha: number;
 }
 export type ColorFormat = 'hex' | 'oklch' | 'rgb';

export interface RampStop {
  step: number;
  hex: string;
  oklch: string;
  rgb: string;
}

export interface ContrastStatus {
  ratio: number;
  aa: boolean;
  aaa: boolean;
}

export type FeedbackAnchor = Record<FeedbackRole, OklchColor>;

let registered = false;
function ensureSpaces(): void {
  if (registered) return;
  ColorSpace.register(sRGB);
  ColorSpace.register(OKLCH);
  registered = true;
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
  return serialize(to({ spaceId: 'oklch', coords: [color.l, color.c, color.h] as [number, number, number], alpha: color.alpha ?? 1 }, sRGB), { format: 'rgb' });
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

export function createRamp(css: string, steps: RampStepCount = 11): RampStop[] {
  if (steps !== 5 && steps !== 9 && steps !== 11) {
    throw new RangeError('Ramp requires 5, 9, or 11 steps');
  }
  const ramp = buildRamp(parseToOklch(css), steps);
  return Object.entries(ramp)
    .map(([step, color]) => ({
      step: Number(step),
      hex: oklchToHex(color),
      oklch: formatOklch(color),
      rgb: serialize(to({ spaceId: 'oklch', coords: [color.l, color.c, color.h] as [number, number, number], alpha: color.alpha ?? 1 }, sRGB), { format: 'rgb' }),
    }))
    .sort((a, b) => a.step - b.step);
}

export function contrastStatus(foreground: string, background: string): ContrastStatus {
  ensureSpaces();
  const fg = parseOpaque(foreground);
  const bg = parseOpaque(background);
  const ratio = contrastWCAG21(
    { spaceId: 'oklch', coords: [fg.l, fg.c, fg.h], alpha: 1 },
    { spaceId: 'oklch', coords: [bg.l, bg.c, bg.h], alpha: 1 },
  );
  return { ratio, aa: ratio >= 4.5, aaa: ratio >= 7 };
}

export function statusAnchors(): FeedbackAnchor {
  return buildFeedbackColors();
}
