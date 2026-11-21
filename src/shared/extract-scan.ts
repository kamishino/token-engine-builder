/**
 * extract-scan — Source-file scanning: colour, font and radius signal capture
 * into ScanState, plus the deterministic source-file walk.
 */
import { readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { formatOklch, parseToOklch } from './colors.js';
import {
  rememberRole,
  roleForColorName,
  type ColorCandidate,
  type DesignFrontmatter,
} from './extract-compose.js';
import type { OklchColor } from './types.js';

export interface ScanState {
  candidates: Map<string, ColorCandidate>;
  fontFamily: string | undefined;
  radiusCounts: Map<number, number>;
  tailwindColors: Map<string, { role: string; color: OklchColor }>;
  frontmatter: DesignFrontmatter | undefined;
}

export function createScanState(): ScanState {
  return {
    candidates: new Map(),
    fontFamily: undefined,
    radiusCounts: new Map(),
    tailwindColors: new Map(),
    frontmatter: undefined,
  };
}

const NAMED_COLOR =
  /([A-Za-z0-9_-]+)["']?\s*:\s*["']?(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|oklch\([^)]*\)|rgba?\([^)]*\))/g;
const BARE_COLOR = /(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|oklch\([^)]*\))/g;

export function nameScore(name: string): number {
  const n = name.toLowerCase();
  if (/(brand|primary|accent)/.test(n)) return 60;
  if (/(main|cta|link|button)/.test(n)) return 20;
  if (/(bg|background|surface|text|border|base)/.test(n)) return -40;
  return 0;
}

export function parseDesignFrontmatter(text: string, rel: string): DesignFrontmatter | undefined {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (block?.[1] === undefined) return undefined;
  const fm = block[1];
  const pick = (pattern: RegExp): string | undefined => pattern.exec(fm)?.[1];
  const colorOf = (key: string): string | undefined =>
    pick(new RegExp(`"?${key}"?\\s*:\\s*["']((?:#[0-9a-fA-F]{3,8})|oklch\\([^)]*\\))["']`));
  const rounded: DesignFrontmatter['rounded'] = (() => {
    const sm = pick(/"?sm"?\s*:\s*["']([0-9.]+)px["']/);
    const md = pick(/"?md"?\s*:\s*["']([0-9.]+)px["']/);
    const lg = pick(/"?lg"?\s*:\s*["']([0-9.]+)px["']/);
    return sm !== undefined && md !== undefined && lg !== undefined
      ? { sm: Number(sm), md: Number(md), lg: Number(lg) }
      : undefined;
  })();
  const componentsRaw = pick(/components:\s*\[([^\]]*)\]/);
  const primary = colorOf('primary');
  const secondary = colorOf('secondary');
  const fontSans = pick(/"?fontSans"?\s*:\s*["']([^"']+)["']/);
  const scaleRaw = Number(pick(/"?scale"?\s*:\s*["']?([0-9.]+)["']?/)) || undefined;
  const density = pick(/"?density"?\s*:\s*["'](\w+)["']/);
  return {
    ...(primary === undefined ? {} : { primary }),
    ...(secondary === undefined ? {} : { secondary }),
    ...(fontSans === undefined ? {} : { fontSans }),
    ...(scaleRaw === undefined ? {} : { scale: scaleRaw }),
    ...(rounded === undefined ? {} : { rounded }),
    ...(density === undefined ? {} : { density }),
    components:
      componentsRaw === undefined
        ? []
        : componentsRaw
            .split(',')
            .map((s) => s.trim().replaceAll(/["']/g, ''))
            .filter(Boolean),
    source: rel,
  };
}

export function recordCandidate(
  state: ScanState,
  raw: string,
  name: string,
  relSource: string,
): void {
  let color: OklchColor;
  try {
    color = parseToOklch(raw);
  } catch {
    return;
  }
  const key = formatOklch(color);
  const existing = state.candidates.get(key);
  const score =
    nameScore(name) +
    (color.c < 0.03 ? -50 : color.c * 100) +
    (color.l >= 0.35 && color.l <= 0.75 ? 20 : -20);
  if (existing === undefined) {
    state.candidates.set(key, { color, score, count: 1, source: relSource, name });
  } else {
    existing.count += 1;
    existing.score = Math.max(existing.score, score);
  }
}

export function captureTypographySignals(state: ScanState, text: string): void {
  if (state.fontFamily === undefined) {
    const font = /font-family\s*:\s*([^;}{]+)/i.exec(text);
    if (font?.[1] !== undefined) state.fontFamily = font[1].replaceAll(/["']/g, '').trim();
  }
  for (const match of text.matchAll(/border-radius\s*:\s*([0-9.]+)px/g)) {
    if (match[1] !== undefined) {
      const value = Number(match[1]);
      state.radiusCounts.set(value, (state.radiusCounts.get(value) ?? 0) + 1);
    }
  }
}

function recordRoleColor(state: ScanState, roleOrName: string, color: OklchColor): void {
  const role = roleForColorName(roleOrName);
  if (role !== undefined) rememberRole(role, color, state.tailwindColors);
}

function extractTailwindConfig(text: string, relSource: string, state: ScanState): void {
  const colorBlockMatch = /colors\s*:\s*\{((?:[^{}]|\{[^{}]*\})*)\}/s.exec(text);
  if (colorBlockMatch?.[1] !== undefined) {
    const block = colorBlockMatch[1];
    const entryRegex = /([a-zA-Z0-9_-]+)\s*:\s*(?:\{([^}]+)\}|["']([^"']+)["'])/g;
    for (const match of block.matchAll(entryRegex)) {
      const roleOrName = (match[1] || '').toLowerCase();
      const nested = match[2];
      const direct = match[3];
      if (direct) {
        try {
          const col = parseToOklch(direct);
          recordCandidate(state, direct, roleOrName, relSource);
          recordRoleColor(state, roleOrName, col);
        } catch {
          /* skip */
        }
      } else if (nested) {
        const shade500 = /(?:500|DEFAULT)\s*:\s*["']([^"']+)["']/.exec(nested);
        const anyShade = /(?:[0-9]{2,3})\s*:\s*["']([^"']+)["']/.exec(nested);
        const target = shade500?.[1] || anyShade?.[1];
        if (target) {
          try {
            const col = parseToOklch(target);
            recordCandidate(state, target, roleOrName, relSource);
            recordRoleColor(state, roleOrName, col);
          } catch {
            /* skip */
          }
        }
      }
    }
  }
}

function extractCssColorVariables(text: string, relSource: string, state: ScanState): void {
  for (const match of text.matchAll(/--color-([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g)) {
    const varName = `--color-${match[1]}`;
    const val = (match[2] || '').trim();
    try {
      const col = parseToOklch(val);
      recordCandidate(state, val, varName, relSource);
      recordRoleColor(state, varName, col);
    } catch {
      /* skip */
    }
  }
}

export function scanTextColors(text: string, relSource: string, state: ScanState): void {
  for (const match of text.matchAll(NAMED_COLOR)) {
    if (match[1] !== undefined && match[2] !== undefined)
      recordCandidate(state, match[2], match[1], relSource);
  }
  for (const match of text.matchAll(BARE_COLOR)) {
    if (match[1] !== undefined) recordCandidate(state, match[1], '', relSource);
  }
  captureTypographySignals(state, text);
}

export function scanFile(text: string, relSource: string, state: ScanState): void {
  if (relSource.includes('tailwind.config')) extractTailwindConfig(text, relSource, state);
  if (relSource.endsWith('.css') || relSource.endsWith('.scss'))
    extractCssColorVariables(text, relSource, state);
  if (relSource.endsWith('.md')) {
    const parsed = parseDesignFrontmatter(text, relSource);
    if (parsed !== undefined && parsed.primary !== undefined) {
      if (state.frontmatter === undefined) state.frontmatter = parsed;
      return;
    }
  }
  scanTextColors(text, relSource, state);
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'release', 'coverage', '.next']);
const SCAN_EXTS = new Set(['.css', '.scss', '.json', '.ts', '.tsx', '.js', '.jsx', '.html', '.md']);

/** Deterministic source walk: skips build dirs and non-source extensions. */
export function findSourceFiles(rootDir: string): string[] {
  return readdirSync(rootDir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const path = join(rootDir, entry.name);
      if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : findSourceFiles(path);
      return SCAN_EXTS.has(extname(entry.name)) ? [path] : [];
    });
}
