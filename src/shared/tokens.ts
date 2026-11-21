import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { aliasTarget, containsAlias, followAliasChain } from './aliases.js';
import { dtcgToOklch } from './colors.js';
import { KEBAB_CASE } from './naming.js';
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
  resolveColor(path: string, unresolved?: string[]): OklchColor | undefined;
  checkRawValueViolations(): string[];
  checkUnresolvedAliases(): string[];
}

const THEME_TOKEN_SUFFIX = '.tokens.json';

/** Missing-token-tree error lead line shared by audit and build. */
export function tokensDirNotFound(tokensDir: string): string {
  return `tokens dir not found: ${tokensDir}`;
}

/** Next step when no authored token tree exists; setup is human-invoked, so the advice says who runs it. */
export const MISSING_TOKENS_NEXT =
  'ask the human to run kami-design-token-setup, or prepare an explicit token-engine generate proposal for review';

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
    if (!KEBAB_CASE.test(entry.name)) {
      throw new Error(`${rel}: theme names must be kebab-case`);
    }
    const themeRoot = join(themesDir, entry.name);
    for (const child of readdirSync(themeRoot, { withFileTypes: true })) {
      if (!child.isDirectory()) {
        if (child.name.endsWith(THEME_TOKEN_SUFFIX)) {
          throw new Error(
            `${rel}/${child.name}: theme tokens belong under semantic/ or component/`,
          );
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

/** One tier-discipline finding: the token path and the rule it broke. */
export interface TierIssue {
  path: string;
  message: string;
}

/** `<path> <message>`: the single-line form used in thrown errors and audit reports. */
export function formatTierIssue(issue: TierIssue): string {
  return `${issue.path} ${issue.message}`;
}

/**
 * Strict abstraction policy: primitives hold raw values, semantic tokens alias
 * primitives, and component tokens alias semantic tokens. Missing or cyclic
 * targets are reported separately by `checkUnresolvedAliases`.
 */
export function validateTierDependencies(tokens: ReadonlyMap<string, FlattenedToken>): TierIssue[] {
  const violations: TierIssue[] = [];
  for (const [path, entry] of tokens) {
    const target = aliasTarget(entry.value);
    if (entry.tier === TOKEN_TIER_DIRS.primitive) {
      if (containsAlias(entry.value)) {
        violations.push({ path, message: '(primitive: raw value required, alias is not allowed)' });
      }
      continue;
    }
    if (target === undefined) {
      violations.push({ path, message: `(${entry.tier}: alias value required)` });
      continue;
    }
    const targetEntry = tokens.get(target);
    if (targetEntry === undefined) continue;
    const expected =
      entry.tier === TOKEN_TIER_DIRS.semantic ? TOKEN_TIER_DIRS.primitive : 'semantic';
    if (targetEntry.tier !== expected) {
      violations.push({
        path,
        message: `(${entry.tier}) must alias a ${expected} token, found ${targetEntry.tier} "${target}"`,
      });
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

/** What an overlay rule needs to know about a token: its owning tier and declared `$type`. */
export interface OverlayTarget {
  tier: string;
  type: string | undefined;
}

/**
 * The contract a sparse override leaf must satisfy against its baseline token:
 * the baseline exists, lives in the same tier, and keeps its type. Returns the
 * violation text (without a file prefix) or undefined when the override is valid.
 */
export function overlayViolation(
  path: string,
  base: OverlayTarget | undefined,
  overlay: OverlayTarget,
): string | undefined {
  if (base === undefined) {
    return `override "${path}" matches no baseline token`;
  }
  if (base.tier !== overlay.tier) {
    return `override "${path}" belongs to ${base.tier} but is declared under ${overlay.tier}`;
  }
  if (base.type !== undefined && overlay.type !== undefined && base.type !== overlay.type) {
    return `override "${path}" changes type from "${base.type}" to "${overlay.type}"`;
  }
  return undefined;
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
      const violation = overlayViolation(
        leaf.path,
        base === undefined
          ? undefined
          : {
              tier: tiers.get(leaf.path) as string,
              type: typeof base['$type'] === 'string' ? base['$type'] : undefined,
            },
        {
          tier: file.tier,
          type: typeof leaf.record['$type'] === 'string' ? leaf.record['$type'] : undefined,
        },
      );
      if (violation !== undefined) {
        throw new Error(`${file.path}: ${violation}`);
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
    throw new Error(`token dependency violations:\n${violations.map(formatTierIssue).join('\n')}`);
  }

  const resolveColor = (path: string, unresolved: string[] = []): OklchColor | undefined => {
    const { chain, end } = followAliasChain(path, flat);
    const last = chain[chain.length - 1] as string;
    if (end === 'missing') {
      unresolved.push(last);
      return undefined;
    }
    if (end === 'cycle' || end === 'depth') {
      unresolved.push(`${last} (alias cycle)`);
      return undefined;
    }
    const val = flat.get(last)?.value;
    if (typeof val === 'string') return dtcgToOklch(val);
    if (val !== null && typeof val === 'object' && 'colorSpace' in val) {
      return dtcgToOklch(val as DtcgColorValue);
    }
    return undefined;
  };

  const checkRawValueViolations = (): string[] => {
    const violations = validateTierDependencies(flat).map(formatTierIssue);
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
      if (aliasTarget(entry.value) === undefined) continue;
      const { chain, end } = followAliasChain(startPath, flat);
      if (end !== 'value') unresolved.push(chain.join(' → '));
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
