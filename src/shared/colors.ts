/**
 * OKLCH + WCAG 2.1 / APCA color engine on tree-shaken `colorjs.io/fn` partial imports.
 *
 * Only `sRGB` and `OKLCH` spaces are registered — every other space in
 * colorjs.io is stripped by Rollup (`treeshake.moduleSideEffects: false`).
 * Registration runs inside `ensureSpaces()` so tree-shaking cannot drop it.
 */
import {
  ColorSpace,
  contrastAPCA,
  contrastWCAG21,
  inGamut,
  OKLCH,
  parse,
  serialize,
  sRGB,
  to,
} from 'colorjs.io/fn';
import { DEFAULT_MIN_APCA } from './audit-policy.js';
import type { FeedbackRole } from './roles.js';
import type {
  ColorRamp,
  ContrastKind,
  ContrastResult,
  DtcgColorValue,
  HarmonyMethod,
  OklchColor,
  RampStepCount,
} from './types.js';

let registered = false;

function ensureSpaces(): void {
  if (registered) return;
  ColorSpace.register(sRGB);
  ColorSpace.register(OKLCH);
  registered = true;
}

/** colorjs.io/fn plain-color shape (the object `parse()` returns). */
export interface PlainColor {
  spaceId: string;
  coords: [number | null, number | null, number | null];
  alpha: number;
}

function plain(color: OklchColor): PlainColor {
  ensureSpaces();
  return { spaceId: 'oklch', coords: [color.l, color.c, color.h], alpha: color.alpha ?? 1 };
}

/** Parse any CSS color string (`#hex`, `oklch(...)`, named) into OKLCH coords. */
export function parseToOklch(input: string): OklchColor {
  ensureSpaces();
  const converted = to(parse(input), OKLCH) as unknown as {
    coords: [number | null, number | null, number | null];
    alpha?: number;
  };
  const [l, c, h] = converted.coords;
  return { l: l ?? 0, c: c ?? 0, h: h ?? 0, alpha: converted.alpha ?? 1 };
}

/** Coerce a DTCG color token value (object or CSS string) to OKLCH coords. */
export function dtcgToOklch(value: DtcgColorValue | string): OklchColor {
  if (typeof value === 'string') return parseToOklch(value);
  const [a, b, c] = value.components;
  if (value.colorSpace === 'oklch') return { l: a, c: b, h: c, alpha: value.alpha ?? 1 };
  ensureSpaces();
  const converted = to(
    { spaceId: 'srgb', coords: [a, b, c], alpha: value.alpha ?? 1 } as PlainColor,
    OKLCH,
  ) as unknown as { coords: [number | null, number | null, number | null]; alpha?: number };
  return {
    l: converted.coords[0] ?? 0,
    c: converted.coords[1] ?? 0,
    h: converted.coords[2] ?? 0,
    alpha: converted.alpha ?? 1,
  };
}

/** `oklch(60% 0.15 250deg)` CSS serialization of OKLCH coords (explicit hue unit, alpha-safe). */
export function formatOklch(color: OklchColor): string {
  ensureSpaces();
  return serialize(plain(color))
    .replace(/ ([0-9.]+)(\)| \/)/, ' $1deg$2')
    .replace(
      /\/ ([0-9.]+)\)/,
      (_match, alpha: string) => `/ ${Number((Number(alpha) * 100).toFixed(2))}%)`,
    );
}

/** sRGB hex (`#rrggbb`) fallback for OKLCH coords, gamut-clipped by colorjs.io. */
export function oklchToHex(color: OklchColor): string {
  ensureSpaces();
  return serialize(to(plain(color), sRGB), { format: 'hex' });
}

/** DTCG `$value` object for an OKLCH color, with sRGB hex fallback recorded. */
export function dtcgColorValue(color: OklchColor): DtcgColorValue {
  return {
    colorSpace: 'oklch',
    components: [
      Number(color.l.toFixed(4)),
      Number(color.c.toFixed(4)),
      Number(color.h.toFixed(2)),
    ],
    alpha: color.alpha ?? 1,
    hex: oklchToHex(color),
  };
}

/** WCAG 2.1 contrast ratio (1–21) between two colors, order-independent. */
function contrastRatio(foreground: OklchColor, background: OklchColor): number {
  ensureSpaces();
  return Number(contrastWCAG21(plain(foreground), plain(background)));
}

/**
 * Absolute APCA lightness contrast |Lc| (real algorithm via colorjs.io, not a
 * lightness-difference estimate). APCA is polarity-signed (dark text yields
 * negative Lc); floors compare the absolute value.
 */
function apcaContrast(foreground: OklchColor, background: OklchColor): number {
  ensureSpaces();
  return Math.abs(Number(contrastAPCA(plain(foreground), plain(background))));
}

export function checkContrast(
  foregroundName: string,
  foreground: OklchColor,
  backgroundName: string,
  background: OklchColor,
  minRatio: number,
  minApcaLc = DEFAULT_MIN_APCA,
  kind: ContrastKind = 'text',
): ContrastResult {
  const ratio = contrastRatio(foreground, background);
  const apcaLc = apcaContrast(foreground, background);
  return {
    foreground: foregroundName,
    background: backgroundName,
    kind,
    ratio: Number(ratio.toFixed(2)),
    apcaLc: Number(apcaLc.toFixed(1)),
    pass: ratio >= minRatio && apcaLc >= minApcaLc,
  };
}

/** The full 11-step ramp scale; the 5- and 9-step sets are subsets of it. */
export const FULL_RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

const RAMP_SETS: Record<RampStepCount, { steps: readonly number[]; offsets: readonly number[] }> = {
  5: { steps: [100, 300, 500, 700, 900], offsets: [0.36, 0.18, 0, -0.16, -0.32] },
  9: {
    steps: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    offsets: [0.36, 0.28, 0.18, 0.09, 0, -0.08, -0.16, -0.24, -0.32],
  },
  11: {
    steps: FULL_RAMP_STEPS,
    offsets: [0.42, 0.36, 0.28, 0.18, 0.09, 0, -0.08, -0.16, -0.24, -0.32, -0.4],
  },
};

/** True when the color renders inside the sRGB gamut without clipping. */
export function isInSrgb(color: OklchColor): boolean {
  ensureSpaces();
  return Boolean(inGamut(plain(color), sRGB));
}

/**
 * Clamp a color into the sRGB gamut by reducing chroma only (binary search,
 * 24 iterations): hue and lightness are preserved exactly, so the CSS oklch()
 * output and the hex fallback agree on every display.
 * Kept hand-rolled after measuring colorjs.io's toGamut(method:'css') on probe
 * colors: it shifted hue up to 3.5° and lightness up to 0.009, while this
 * search holds both exact (chroma floored to 4dp so serialization stays in gamut).
 */
export function clampToSrgb(color: OklchColor): OklchColor {
  if (isInSrgb(color)) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (isInSrgb({ ...color, c: mid })) lo = mid;
    else hi = mid;
  }
  return {
    l: Number(color.l.toFixed(4)),
    // Floor (not round) so 4dp serialization cannot push the color back out of gamut.
    c: Number((Math.floor(lo * 10000) / 10000).toFixed(4)),
    h: Number(color.h.toFixed(2)),
    alpha: color.alpha ?? 1,
  };
}

/**
 * Build a ramp landing exactly on `anchor` at step 500, at the chosen step
 * count (5, 9, or 11). Chroma tapers toward both ends so near-white and
 * near-black steps stay in gamut; step 500 keeps the exact anchor chroma.
 * Every step is chroma-clamped into the sRGB gamut (step 500 = clamped anchor).
 */
export function buildRamp(anchor: OklchColor, stepCount: RampStepCount = 11): ColorRamp {
  const set = RAMP_SETS[stepCount];
  const maxPositiveOffset = set.offsets[0] ?? 0.42;
  const ramp: ColorRamp = {};
  set.steps.forEach((step, index) => {
    const offset = set.offsets[index] ?? 0;
    const l = Math.min(0.98, Math.max(0.05, anchor.l + offset));
    const taper = 1 - (Math.abs(offset) / maxPositiveOffset) * 0.9;
    const c = step === 500 ? anchor.c : anchor.c * Math.max(0.1, taper);
    ramp[step] = clampToSrgb({ l, c, h: anchor.h, alpha: 1 });
  });
  return ramp;
}

const HARMONY_RULES: Record<HarmonyMethod, { offsets: readonly number[]; chromaFactor: number }> = {
  triadic: { offsets: [120, 240], chromaFactor: 0.85 },
  analogous: { offsets: [35, -35], chromaFactor: 0.85 },
  complementary: { offsets: [180], chromaFactor: 1 },
  'split-complementary': { offsets: [150, 210], chromaFactor: 0.9 },
  tetradic: { offsets: [90, 180], chromaFactor: 0.8 },
  monochromatic: { offsets: [0], chromaFactor: 0.6 },
};

/**
 * Derive harmony anchors from a brand anchor: hue rotated by the method's
 * offsets, chroma scaled by its factor (capped at 0.30), lightness preserved
 * inside the UI-viable band. First result is `secondary`, second `accent`.
 */
export function buildHarmony(anchor: OklchColor, method: HarmonyMethod): OklchColor[] {
  const rule = HARMONY_RULES[method];
  return rule.offsets.map((offset) =>
    clampToSrgb({
      l: Number(Math.min(0.68, Math.max(0.42, anchor.l)).toFixed(4)),
      c: Number(Math.min(0.3, Math.max(0.02, anchor.c * rule.chromaFactor)).toFixed(4)),
      h: Number(((((anchor.h + offset) % 360) + 360) % 360).toFixed(2)),
      alpha: anchor.alpha ?? 1,
    }),
  );
}

const FEEDBACK_ANCHORS: Record<FeedbackRole, OklchColor> = {
  success: { l: 0.58, c: 0.18, h: 150, alpha: 1 },
  warning: { l: 0.72, c: 0.2, h: 75, alpha: 1 },
  danger: { l: 0.52, c: 0.22, h: 25, alpha: 1 },
  info: { l: 0.59, c: 0.19, h: 230, alpha: 1 },
  help: { l: 0.56, c: 0.2, h: 290, alpha: 1 },
};

/** Fixed accessible feedback anchors (bounded hue/chroma/lightness ranges per role). */
export function buildFeedbackColors(): Record<FeedbackRole, OklchColor> {
  return Object.fromEntries(
    Object.entries(FEEDBACK_ANCHORS).map(([role, color]) => [role, { ...color }]),
  ) as Record<FeedbackRole, OklchColor>;
}
