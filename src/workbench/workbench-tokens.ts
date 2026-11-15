/**
 * Workbench token source loading, validation, and CSS/metadata generation.
 *
 * Canonical DTCG sources own both the sandbox and shell token views:
 * `tokens/{sandbox,shell}/{primitive,semantic,component}.tokens.json` plus
 * optional responsive deltas at `tokens/{ns}/overrides/mobile.tokens.json`.
 * Style Dictionary compiles the validated sources via `compileCssDictionary`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compileCssDictionary, tokenValue, type ResolvedToken } from '../shared/compiler.js';
import { deepMerge, validateTierDependencies, type FlattenedToken, type JsonObject } from '../shared/tokens.js';
import type { DtcgValue } from '../shared/types.js';

export const WORKBENCH_NAMESPACES = ['sandbox', 'shell'] as const;
export type WorkbenchNamespace = (typeof WORKBENCH_NAMESPACES)[number];

export const WORKBENCH_TIERS = ['primitive', 'semantic', 'component'] as const;
export type WorkbenchTier = (typeof WORKBENCH_TIERS)[number];

/** Responsive delta media query per namespace (compiler's fixed input table). */
export const WORKBENCH_MEDIA_QUERIES: Record<WorkbenchNamespace, string> = {
  sandbox: '(width <= 767px)',
  shell: '(width < 768px)',
};

/** CSS scope selector per namespace. */
export const WORKBENCH_SELECTORS: Record<WorkbenchNamespace, string> = {
  sandbox: '.sandbox',
  shell: 'html[data-workbench-view="catalog"]',
};

const CSS_NAME_EXTENSION = 'org.token-engine.workbench';
const ALIAS = /^\{([^}]+)\}$/;

export interface WorkbenchTokenEntry {
  path: string;
  cssName: string;
  $type: string;
  $value: DtcgValue;
  cssValue: string;
  source: string;
}

export interface WorkbenchNamespaceSources {
  /** Workspace-relative canonical source files (base tiers). */
  files: string[];
  /** Merged base token tree. */
  base: JsonObject;
  /** Merged responsive override tree, or null when no delta is authored. */
  overrides: JsonObject | null;
  /** Relative path of the overrides file, or null. */
  overridesFile: string | null;
  /** Media query the delta applies under. */
  query: string;
}

export interface WorkbenchTokenSources {
  namespaces: Record<WorkbenchNamespace, WorkbenchNamespaceSources>;
}

export interface WorkbenchNamespaceMetadata {
  sources: string[];
  entries: WorkbenchTokenEntry[];
  overrides: WorkbenchTokenEntry[];
}

export interface WorkbenchTokenMetadata {
  namespaces: Record<WorkbenchNamespace, WorkbenchNamespaceMetadata>;
}

export interface WorkbenchTokenCss {
  css: string;
  metadata: WorkbenchTokenMetadata;
}

interface LeafInfo {
  path: string;
  file: string;
  tier: WorkbenchTier;
  $value: unknown;
  $type: string | undefined;
  cssNameOverride: string | undefined;
}

function kebab(segment: string): string {
  return segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function isAlias(value: unknown): value is string {
  return typeof value === 'string' && ALIAS.test(value.trim());
}

function aliasTarget(value: string): string {
  return ALIAS.exec(value.trim())?.[1] as string;
}

function defaultCssName(ns: WorkbenchNamespace, path: string): string {
  return `--${ns}-${path.split('.').map(kebab).join('-')}`;
}

function readJson(abs: string, rel: string): JsonObject {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(abs, 'utf8'));
  } catch (error) {
    throw new Error(
      `${rel}: invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${rel}: token file must contain a JSON object`);
  }
  return parsed as JsonObject;
}

function cssNameOverrideOf(record: JsonObject, file: string, path: string): string | undefined {
  const extensions = record['$extensions'];
  if (extensions === null || typeof extensions !== 'object' || Array.isArray(extensions))
    return undefined;
  const wb = (extensions as Record<string, unknown>)[CSS_NAME_EXTENSION];
  if (wb === null || typeof wb !== 'object' || Array.isArray(wb)) return undefined;
  const cssName = (wb as Record<string, unknown>)['cssName'];
  if (typeof cssName !== 'string') return undefined;
  if (!cssName.startsWith('--')) {
    throw new Error(
      `${file}: token "${path}" $extensions cssName must be a full "--..." name, got "${cssName}"`,
    );
  }
  return cssName;
}

/** Walk a tree, collecting every `$value` leaf with its dotted path. */
function collectLeaves(
  node: JsonObject,
  tier: WorkbenchTier,
  file: string,
  prefix: string,
  inheritedType: string | undefined,
  out: LeafInfo[],
): void {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    if (value === null || typeof value !== 'object' || Array.isArray(value)) continue;
    const record = value as JsonObject;
    const path = prefix === '' ? key : `${prefix}.${key}`;
    const type = typeof record['$type'] === 'string' ? (record['$type'] as string) : inheritedType;
    if ('$value' in record) {
      out.push({
        path,
        file,
        tier,
        $value: record['$value'],
        $type: type,
        cssNameOverride: cssNameOverrideOf(record, file, path),
      });
    } else {
      collectLeaves(record, tier, file, path, type, out);
    }
  }
}

function loadNamespace(rootDir: string, ns: WorkbenchNamespace): WorkbenchNamespaceSources {
  const files: string[] = [];
  const base: JsonObject = {};
  const leaves: LeafInfo[] = [];

  for (const tier of WORKBENCH_TIERS) {
    const rel = `tokens/${ns}/${tier}.tokens.json`;
    const abs = join(rootDir, rel);
    if (!existsSync(abs)) {
      throw new Error(`${rel}: missing required token source for namespace "${ns}"`);
    }
    const json = readJson(abs, rel);
    const topKeys = Object.keys(json).filter((key) => !key.startsWith('$'));
    if (topKeys.length !== 1 || topKeys[0] !== tier) {
      throw new Error(
        `${rel}: expected top-level group "${tier}", found ${topKeys.join(', ') || '(none)'}`,
      );
    }
    files.push(rel);
    deepMerge(base, json);
    collectLeaves({ [tier]: json[tier] as JsonObject }, tier, rel, '', undefined, leaves);
  }

  const byPath = new Map<string, LeafInfo>();
  for (const leaf of leaves) byPath.set(leaf.path, leaf);

  // One shared dependency policy: raw primitives, semantic -> primitive,
  // component -> semantic. The workbench adds namespace/type/cycle checks below.
  const flat = new Map<string, FlattenedToken>(
    leaves.map((leaf) => [leaf.path, { value: leaf.$value, tier: leaf.tier }]),
  );
  const dependencyIssues = validateTierDependencies(flat);
  if (dependencyIssues.length > 0) {
    const first = dependencyIssues[0] ?? '';
    const path = first.split(' ')[0] as string;
    const leaf = leaves.find((entry) => entry.path === path);
    throw new Error(`${leaf?.file ?? files[0]}: token "${path}" ${first.slice(path.length)}`);
  }

  // Aliases resolve within the namespace; cycles and dangling targets refuse.
  for (const leaf of leaves) {
    if (!isAlias(leaf.$value)) continue;
    const seen = new Set<string>([leaf.path]);
    let current = aliasTarget(leaf.$value);
    let hops = 0;
    for (;;) {
      const target = byPath.get(current);
      if (target === undefined) {
        throw new Error(
          `${leaf.file}: token "${leaf.path}" references unknown path "${current}" (aliases resolve within namespace "${ns}")`,
        );
      }
      if (seen.has(current)) {
        throw new Error(`${leaf.file}: token "${leaf.path}" alias cycle at "${current}"`);
      }
      if (leaf.$type !== undefined && target.$type !== undefined && leaf.$type !== target.$type) {
        throw new Error(
          `${leaf.file}: token "${leaf.path}" type "${leaf.$type}" does not match alias target "${current}" type "${target.$type}"`,
        );
      }
      seen.add(current);
      if (!isAlias(target.$value)) break;
      current = aliasTarget(target.$value);
      if (++hops > 32) {
        throw new Error(`${leaf.file}: token "${leaf.path}" alias chain too deep`);
      }
    }
  }

  // Unique CSS names across the namespace.
  const seenNames = new Map<string, string>();
  for (const leaf of leaves) {
    const name = leaf.cssNameOverride ?? defaultCssName(ns, leaf.path);
    const previous = seenNames.get(name);
    if (previous !== undefined) {
      throw new Error(
        `${leaf.file}: token "${leaf.path}" cssName "${name}" collides with token "${previous}"`,
      );
    }
    seenNames.set(name, leaf.path);
  }

  // Responsive delta (optional; missing/empty means no media block).
  const overridesRel = `tokens/${ns}/overrides/mobile.tokens.json`;
  const overridesAbs = join(rootDir, overridesRel);
  let overrides: JsonObject | null = null;
  let overridesFile: string | null = null;
  if (existsSync(overridesAbs)) {
    const json = readJson(overridesAbs, overridesRel);
    const overrideKeys = Object.keys(json).filter((key) => !key.startsWith('$'));
    if (overrideKeys.length > 0) {
      for (const key of overrideKeys) {
        if (!(WORKBENCH_TIERS as readonly string[]).includes(key)) {
          throw new Error(`${overridesRel}: expected a ${WORKBENCH_TIERS.join('/')} root, found "${key}"`);
        }
      }
      const overrideLeaves: LeafInfo[] = [];
      for (const key of overrideKeys) {
        collectLeaves({ [key]: json[key] as JsonObject }, key as WorkbenchTier, overridesRel, '', undefined, overrideLeaves);
      }
      const effective = new Map(flat);
      for (const leaf of overrideLeaves) {
        const base = byPath.get(leaf.path);
        if (base === undefined) {
          throw new Error(`${overridesRel}: override "${leaf.path}" matches no baseline token`);
        }
        if (base.tier !== leaf.tier) {
          throw new Error(`${overridesRel}: override "${leaf.path}" belongs to ${base.tier} but is declared under ${leaf.tier}`);
        }
        if (base.$type !== undefined && leaf.$type !== undefined && base.$type !== leaf.$type) {
          throw new Error(`${overridesRel}: override "${leaf.path}" changes type from "${base.$type}" to "${leaf.$type}"`);
        }
        effective.set(leaf.path, { value: leaf.$value, tier: leaf.tier });
      }
      const overrideIssues = validateTierDependencies(effective);
      if (overrideIssues.length > 0) {
        throw new Error(`${overridesRel}: ${overrideIssues[0] ?? 'invalid override'}`);
      }
      overrides = json;
      overridesFile = overridesRel;
    }
  }

  return { files, base, overrides, overridesFile, query: WORKBENCH_MEDIA_QUERIES[ns] };
}

/**
 * Load + validate both workbench namespaces from canonical DTCG sources.
 * Throws errors naming the exact file/path on any discipline violation.
 */
export function loadWorkbenchTokenSources(rootDir: string): WorkbenchTokenSources {
  const root = resolve(rootDir);
  return {
    namespaces: {
      sandbox: loadNamespace(root, 'sandbox'),
      shell: loadNamespace(root, 'shell'),
    },
  };
}

function cssNameMap(
  rootDir: string,
  ns: WorkbenchNamespace,
): Map<string, { cssName: string; file: string }> {
  const map = new Map<string, { cssName: string; file: string }>();
  for (const tier of WORKBENCH_TIERS) {
    const rel = `tokens/${ns}/${tier}.tokens.json`;
    const abs = join(rootDir, rel);
    if (!existsSync(abs)) continue;
    const leaves: LeafInfo[] = [];
    collectLeaves(readJson(abs, rel), tier, rel, '', undefined, leaves);
    for (const leaf of leaves) {
      map.set(leaf.path, {
        cssName: leaf.cssNameOverride ?? defaultCssName(ns, leaf.path),
        file: leaf.file,
      });
    }
  }
  return map;
}

function entriesFromResolved(
  resolved: ResolvedToken[],
  names: Map<string, { cssName: string; file: string }>,
  ns: WorkbenchNamespace,
  fallbackSource: string,
): WorkbenchTokenEntry[] {
  return resolved.map((token) => {
    const path = token.path.join('.');
    const named = names.get(path);
    const cssName = named?.cssName ?? defaultCssName(ns, path);
    const rawValue = token.original?.$value ?? token.original?.value ?? tokenValue(token);
    const cssValue = isAlias(rawValue)
      ? `var(${names.get(aliasTarget(rawValue))?.cssName ?? defaultCssName(ns, aliasTarget(rawValue))})`
      : String(tokenValue(token));
    return {
      path,
      cssName,
      $type: token.$type ?? token.type ?? '',
      $value: rawValue as DtcgValue,
      cssValue,
      source: named?.file ?? fallbackSource,
    };
  });
}

function overrideLeafPaths(tree: JsonObject): string[] {
  const paths: string[] = [];
  const visit = (node: JsonObject, prefix: string): void => {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      if (value === null || typeof value !== 'object' || Array.isArray(value)) continue;
      const record = value as JsonObject;
      const path = prefix === '' ? key : `${prefix}.${key}`;
      if ('$value' in record) paths.push(path);
      else visit(record, path);
    }
  };
  visit(tree, '');
  return paths.sort();
}

/** Compile both namespaces (+ responsive deltas) to scoped CSS with metadata. */
export async function buildWorkbenchTokenCss(rootDir: string): Promise<WorkbenchTokenCss> {
  const root = resolve(rootDir);
  const sources = loadWorkbenchTokenSources(root);
  const cssBlocks: string[] = [];
  const metadata = {} as WorkbenchTokenMetadata['namespaces'];

  for (const ns of WORKBENCH_NAMESPACES) {
    const nsSources = sources.namespaces[ns];
    const names = cssNameMap(root, ns);
    const cssNames: Record<string, string> = {};
    for (const [path, named] of names) cssNames[path] = named.cssName;
    const selector = WORKBENCH_SELECTORS[ns];

    const baseResult = await compileCssDictionary({
      tokens: nsSources.base,
      selector,
      outputReferences: true,
      preserveUnits: true,
      cssNames,
    });
    cssBlocks.push(baseResult.css);
    const entries = entriesFromResolved(baseResult.tokens, names, ns, nsSources.files[0] as string);

    let overrides: WorkbenchTokenEntry[] = [];
    if (nsSources.overrides !== null && nsSources.overridesFile !== null) {
      const overridePaths = overrideLeafPaths(nsSources.overrides);
      if (overridePaths.length > 0) {
        const merged = deepMerge(structuredClone(nsSources.base), nsSources.overrides);
        const deltaResult = await compileCssDictionary({
          tokens: merged,
          selector,
          outputReferences: true,
          preserveUnits: true,
          cssNames,
          filterPaths: overridePaths,
        });
        cssBlocks.push(`@media ${nsSources.query} {\n${deltaResult.css}}`);
        overrides = entriesFromResolved(
          deltaResult.tokens.filter((token) => overridePaths.includes(token.path.join('.'))),
          names,
          ns,
          nsSources.overridesFile,
        ).map((entry) => ({ ...entry, source: nsSources.overridesFile as string }));
      }
    }

    metadata[ns] = { sources: nsSources.files, entries, overrides };
  }

  return { css: cssBlocks.join('\n'), metadata: { namespaces: metadata } };
}
