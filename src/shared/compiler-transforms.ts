/**
 * compiler-transforms — Style Dictionary value transforms (DTCG → CSS).
 */
import { usesReferences } from 'style-dictionary/utils';
import { dtcgToOklch, formatOklch } from './colors.js';
import { tokenValue, type SdToken } from './compiler-dictionary.js';
import type { DtcgColorValue } from './types.js';

export const oklchTransform = {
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

export const dimensionRemTransform = {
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
export function dimensionToCss(value: unknown): string {
  if (value !== null && typeof value === 'object' && 'value' in value && 'unit' in value) {
    const dimension = value as { value: number; unit: string };
    return dimension.value === 0 ? '0' : `${dimension.value}${dimension.unit}`;
  }
  return String(value);
}

export const durationCssTransform = {
  name: 'duration/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'duration',
  transform: (token: SdToken) => dimensionToCss(tokenValue(token)),
};

export const cubicBezierCssTransform = {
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

export const shadowCssTransform = {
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
export const dimensionPreserveTransform = {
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

export const fontFamilyCssTransform = {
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

export const fontWeightCssTransform = {
  name: 'fontWeight/css',
  type: 'value' as const,
  transitive: true,
  filter: (token: SdToken) => (token.$type ?? token.type) === 'fontWeight',
  transform: (token: SdToken) => {
    const value = tokenValue(token);
    return typeof value === 'number' ? String(value) : value;
  },
};
