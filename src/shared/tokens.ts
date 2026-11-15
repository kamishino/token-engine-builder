import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dtcgToOklch } from './colors.js';
import type { DtcgColorValue, OklchColor } from './types.js';

export type JsonObject = Record<string, unknown>;

export interface FlattenedToken {
  value: unknown;
  tier: 'primitive' | 'semantic' | 'component' | string;
}

export interface LoadedTokenTree {
  merged: JsonObject;
  flat: ReadonlyMap<string, FlattenedToken>;
  files: Array<{ path: string; tier: string }>;
  resolveColor(path: string, unresolved?: string[], depth?: number): OklchColor | undefined;
  checkRawValueViolations(): string[];
  checkUnresolvedAliases(): string[];
}

const ALIAS = /^\{([^}]+)\}$/;
const THEME_TOKEN_SUFFIX = '.tokens.json';
const THEME_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 3-tier tree layout: the only definition of tier directory names. */
export const TOKEN_TIER_DIRS = {
  primitive: 'primitive',
  semantic: 'semantic',
  component: 'component',
} as const;

/** Contextual overrides live outside the three abstraction tiers. */
export const THEME_DIR = 'themes';
/** Shared semantic/component tokens are the default (light) appearance. */
export const DEFAULT_THEME = 'light';

/** Recursively discover all `.tokens.json` files in a directory, sorted. */
export function findTokenFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return findTokenFiles(path);
      return entry.name.endsWith(THEME_TOKEN_SUFFIX) ? [path] : [];
    })
    .sort();
}

/**
 * Discovery order: the shared baseline (`light`) plus every appearance directory
 * under `themes/` that actually contains token overrides. An unbootstrapped tree
 * yields no themes so callers can report the missing input.
 */
export function tokenThemes(tokensDir: string): string[] {
  const baseline = (Object.values(TOKEN_TIER_DIRS) as string[]).some(
    (tier) => findTokenFiles(join(tokensDir, tier)).length > 0,
  );
  if (!baseline) return [];

  const themesDir = join(tokensDir, THEME_DIR);
  if (!existsSync(themesDir)) return [DEFAULT_THEME];

  const names: string[] = [];
  for (const entry of readdirSync(themesDir, { withFileTypes: true })) {
    const rel = `${THEME_DIR}/${entry.name}`;
    if (!entry.isDirectory()) {
      if (entry.name.endsWith(THEME_TOKEN_SUFFIX)) {
        throw new Error(`${rel}: theme tokens belong under ${THEME_DIR}/<name>/semantic|component`);
      }
      continue;
    }
    if (entry.name === DEFAULT_THEME) {
      throw new Error(`${rel}: "${DEFAULT_THEME}" is reserved for the shared baseline tokens`);
    }
    if (!THEME_NAME.test(entry.name)) {
      throw new Error(`${rel}: theme names must be kebab-case`);
    }
    const themeRoot = join(themesDir, entry.name);
    for (const child of readdirSync(themeRoot, { withFileTypes: true })) {
      if (!child.isDirectory()) {
        if (child.name.endsWith(THEME_TOKEN_SUFFIX)) {
          throw new Error(`${rel}/${child.name}: theme tokens belong under semantic/ or component/`);
        }
        continue;
      }
      if (child.name !== TOKEN_TIER_DIRS.semantic && child.name !== TOKEN_TIER_DIRS.component) {
        throw new Error(
          `${rel}/${child.name}: themes may only override ${TOKEN_TIER_DIRS.semantic}/ or ${TOKEN_TIER_DIRS.component}/ tokens`,
        );
      }
    }
    if (
      findTokenFiles(join(themeRoot, TOKEN_TIER_DIRS.semantic)).length > 0 ||
      findTokenFiles(join(themeRoot, TOKEN_TIER_DIRS.component)).length > 0
    ) {
      names.push(entry.name);
    }
  }
  return [DEFAULT_THEME, ...names.sort()];
}

/** Source files for one appearance: baseline tiers, then that theme's overrides. */
export function tokenSourceFiles(
  tokensDir: string,
  theme: string = DEFAULT_THEME,
): Array<{ path: string; tier: string }> {
  if (theme !== DEFAULT_THEME && !tokenThemes(tokensDir).includes(theme)) {
    throw new Error(
      `theme "${theme}" not found: expected ${join(tokensDir, THEME_DIR, theme)}/{semantic,component}/**/*.tokens.json`,
    );
  }
  const files: Array<{ path: string; tier: string }> = [];
  for (const tier of Object.values(TOKEN_TIER_DIRS) as string[]) {
    for (const path of findTokenFiles(join(tokensDir, tier))) files.push({ path, tier });
  }
  if (theme !== DEFAULT_THEME) {
    const themeRoot = join(tokensDir, THEME_DIR, theme);
    for (const tier of [TOKEN_TIER_DIRS.semantic, TOKEN_TIER_DIRS.component]) {
      for (const path of findTokenFiles(join(themeRoot, tier))) files.push({ path, tier });
    }
  }
  return files;
}

/** Deep merge two JSON objects in place without mutation to source. */
export function deepMerge(target: JsonObject, source: JsonObject): JsonObject {
  for (const [key, value] of Object.entries(source)) {
    const existing = target[key];
    if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      existing !== null &&
      typeof existing === 'object' &&
      !Array.isArray(existing)
    ) {
      deepMerge(existing as JsonObject, value as JsonObject);
    } else {
      target[key] = value;
    }
  }
  return target;
}

/** Walk a DTCG tree, visiting every leaf that carries `$value` with its joined path. */
export function walkTokenLeaves(
  node: JsonObject,
  separator: string,
  visit: (path: string, record: JsonObject) => void,
  prefix = '',
): void {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    if (value === null || typeof value !== 'object') continue;
    const path = prefix === '' ? key : `${prefix}${separator}${key}`;
    const record = value as JsonObject;
    if ('$value' in record) visit(path, record);
    else walkTokenLeaves(record, separator, visit, path);
  }
}

/** Flatten a token tree to dotted paths → raw `$value`, recording the owning tier. */
export function flattenTokens(
  node: JsonObject,
  prefix = '',
  tier = 'unknown',
  out: Map<string, FlattenedToken> = new Map(),
): Map<string, FlattenedToken> {
  walkTokenLeaves(
    node,
    '.',
    (path, record) => {
      out.set(path, { value: record['$value'], tier });
    },
    prefix,
  );
  return out;
}

function containsAlias(value: unknown): boolean {
  if (typeof value === 'string') return ALIAS.test(value.trim());
  if (value !== null && typeof value === 'object') {
    return Object.values(value as JsonObject).some((entry) => containsAlias(entry));
  }
  return false;
}

/**
 * Strict abstraction policy: primitives hold raw values, semantic tokens alias
 * primitives, and component tokens alias semantic tokens. Missing or cyclic
 * targets are reported separately by `checkUnresolvedAliases`.
 */
export function validateTierDependencies(tokens: ReadonlyMap<string, FlattenedToken>): string[] {
  const violations: string[] = [];
  for (const [path, entry] of tokens) {
    const target = typeof entry.value === 'string' ? (ALIAS.exec(entry.value.trim())?.[1] ?? undefined) : undefined;
    if (entry.tier === TOKEN_TIER_DIRS.primitive) {
      if (containsAlias(entry.value)) {
        violations.push(`${path} (primitive: raw value required, alias is not allowed)`);
      }
      continue;
    }
    if (target === undefined) {
      violations.push(`${path} (${entry.tier}: alias value required)`);
      continue;
    }
    const targetEntry = tokens.get(target);
    if (targetEntry === undefined) continue;
    const expected = entry.tier === TOKEN_TIER_DIRS.semantic ? TOKEN_TIER_DIRS.primitive : 'semantic';
    if (targetEntry.tier !== expected) {
      violations.push(
        `${path} (${entry.tier}) must alias a ${expected} token, found ${targetEntry.tier} "${target}"`,
      );
    }
  }
  return violations;
}

/** Set a token leaf record at a dotted path, preserving its group metadata. */
export function setTokenLeaf(tree: JsonObject, segments: string[], record: JsonObject): void {
  let node = tree;
  for (const segment of segments.slice(0, -1)) {
    const next = node[segment];
    if (next === null || typeof next !== 'object') {
      node[segment] = {};
    }
    node = node[segment] as JsonObject;
  }
  const last = segments[segments.length - 1] as string;
  const existing = node[last];
  node[last] = {
    ...(existing !== null && typeof existing === 'object' ? (existing as JsonObject) : {}),
    ...record,
  };
}

/**
 * Compose one appearance: shared primitive/semantic/component sources, then the
 * selected theme's sparse alias patches. Parsed/cache documents are never mutated.
 */
export function loadTokenTree(
  tokensDir: string,
  options?: { theme?: string | undefined; cache?: Map<string, unknown> | undefined },
): LoadedTokenTree {
  const theme = options?.theme ?? DEFAULT_THEME;
  const files = tokenSourceFiles(tokensDir, theme);
  if (files.length === 0) {
    throw new Error(
      `no token sources found under ${tokensDir}: expected ${TOKEN_TIER_DIRS.primitive}/, ${TOKEN_TIER_DIRS.semantic}/ and ${TOKEN_TIER_DIRS.component}/`,
    );
  }

  const read = (path: string): JsonObject => {
    const cached = options?.cache?.get(path);
    if (cached !== undefined) return cached as JsonObject;
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as JsonObject;
    options?.cache?.set(path, parsed);
    return parsed;
  };

  const themeRoot = join(tokensDir, THEME_DIR, theme);
  const records = new Map<string, JsonObject>();
  const tiers = new Map<string, string>();
  const merged: JsonObject = {};

  for (const file of files) {
    const json = read(file.path);
    const isOverlay = theme !== DEFAULT_THEME && file.path.startsWith(themeRoot);
    const leaves: Array<{ path: string; segments: string[]; record: JsonObject }> = [];
    walkTokenLeaves(json, '.', (path, record) => {
      leaves.push({ path, segments: path.split('.'), record });
    });

    for (const leaf of leaves) {
      const base = records.get(leaf.path);
      if (!isOverlay) {
        if (base !== undefined) {
          throw new Error(`${file.path}: duplicate token "${leaf.path}" in baseline sources`);
        }
        records.set(leaf.path, leaf.record);
        tiers.set(leaf.path, file.tier);
        continue;
      }
      if (base === undefined) {
        throw new Error(`${file.path}: override "${leaf.path}" matches no baseline token`);
      }
      const ownerTier = tiers.get(leaf.path) as string;
      if (ownerTier !== file.tier) {
        throw new Error(
          `${file.path}: override "${leaf.path}" belongs to ${ownerTier} but is declared under ${file.tier}`,
        );
      }
      const baseType = base['$type'];
      const overlayType = leaf.record['$type'];
      if (typeof baseType === 'string' && typeof overlayType === 'string' && baseType !== overlayType) {
        throw new Error(
          `${file.path}: override "${leaf.path}" changes type from "${baseType}" to "${overlayType}"`,
        );
      }
      records.set(leaf.path, { ...base, ...leaf.record });
    }

    if (isOverlay) {
      for (const leaf of leaves) setTokenLeaf(merged, leaf.segments, leaf.record);
    } else {
      // Merge a clone so cached/parsed documents stay untouched.
      deepMerge(merged, structuredClone(json));
    }
  }

  const flat = new Map<string, FlattenedToken>();
  for (const [path, record] of records) {
    flat.set(path, { value: record['$value'], tier: tiers.get(path) as string });
  }

  const violations = validateTierDependencies(flat);
  if (violations.length > 0) {
    throw new Error(`token dependency violations:\n${violations.join('\n')}`);
  }

  const resolveColor = (
    path: string,
    unresolved: string[] = [],
    depth = 0,
  ): OklchColor | undefined => {
    if (depth > 16) {
      unresolved.push(`${path} (alias cycle)`);
      return undefined;
    }
    const entry = flat.get(path);
    if (entry === undefined) {
      unresolved.push(path);
      return undefined;
    }
    const val = entry.value;
    if (typeof val === 'string') {
      const match = ALIAS.exec(val.trim());
      if (match?.[1] !== undefined) return resolveColor(match[1], unresolved, depth + 1);
      return dtcgToOklch(val);
    }
    if (val !== null && typeof val === 'object' && 'colorSpace' in val) {
      return dtcgToOklch(val as DtcgColorValue);
    }
    return undefined;
  };

  const checkRawValueViolations = (): string[] => {
    const violations = validateTierDependencies(flat);
    for (const [path, entry] of flat) {
      if (entry.tier === TOKEN_TIER_DIRS.primitive) continue;
      if (typeof entry.value === 'string' && entry.value.includes('#')) {
        violations.push(`${path} (${entry.tier}: raw hex forbidden)`);
      }
    }
    return violations;
  };

  const checkUnresolvedAliases = (): string[] => {
    const unresolved: string[] = [];
    for (const [startPath, entry] of flat) {
      if (typeof entry.value === 'string') {
        const match = ALIAS.exec(entry.value.trim());
        if (match?.[1] !== undefined) {
          const visited = new Set<string>([startPath]);
          let current = match[1];
          const chain = [startPath, current];
          let depth = 0;
          while (depth < 16) {
            if (!flat.has(current)) {
              unresolved.push(chain.join(' → '));
              break;
            }
            if (visited.has(current)) {
              unresolved.push(chain.join(' → '));
              break;
            }
            visited.add(current);
            const targetVal = flat.get(current)?.value;
            if (typeof targetVal === 'string') {
              const nextMatch = ALIAS.exec(targetVal.trim());
              if (nextMatch?.[1] !== undefined) {
                current = nextMatch[1];
                chain.push(current);
                depth++;
                if (depth >= 16) {
                  unresolved.push(chain.join(' → '));
                  break;
                }
                continue;
              }
            }
            break;
          }
        }
      }
    }
    return unresolved;
  };

  return {
    merged,
    flat,
    files,
    resolveColor,
    checkRawValueViolations,
    checkUnresolvedAliases,
  };
}
