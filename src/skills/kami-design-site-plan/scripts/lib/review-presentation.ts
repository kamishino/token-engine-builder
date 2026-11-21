/**
 * Authored presentation inputs for the sitemap review: style shells, DTCG
 * token compilation, common page-type patterns, and per-type schematics.
 *
 * The website plan JSON schema stays unchanged; region layouts live here in
 * the planning presentation, never in structural facts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileCssDictionary } from '../../../../shared/compiler.js';
import {
  REVIEW_DESCRIPTOR_KIND,
  REVIEW_DESCRIPTOR_SCHEMA_VERSION,
} from '../../../../shared/design-workspace.js';
import { EXIT } from '../../../../shared/exit-codes.js';
import { sha256Hex } from '../../../../shared/guard.js';
import { KEBAB_CASE } from '../../../../shared/naming.js';
import { flattenTokens, loadTokenTree, setTokenLeaf, type JsonObject } from '../../../../shared/tokens.js';
import { SitemapReviewError } from './review.js';

export type ReviewStyleId = 'neutral-light' | 'neutral-dark' | 'editorial-light';

export type RegionKind =
  | 'navigation'
  | 'content'
  | 'media'
  | 'list'
  | 'form'
  | 'action'
  | 'footer';

export interface SketchRegion {
  id: string;
  kind: RegionKind;
  label: string;
  note: string;
}

export interface PageTypeSketch {
  type: string;
  layout: 'stack' | 'split';
  regions: SketchRegion[];
}

export interface PageTypeDocument {
  schemaVersion: 1;
  templates: PageTypeSketch[];
}

export interface CommonPattern {
  id: string;
  label: string;
  layout: 'stack' | 'split';
  regions: SketchRegion[];
}

export interface CommonPatternLibrary {
  schemaVersion: 1;
  patterns: CommonPattern[];
}

export interface ReviewWorkspaceFile {
  kind: typeof REVIEW_DESCRIPTOR_KIND;
  schemaVersion: typeof REVIEW_DESCRIPTOR_SCHEMA_VERSION;
  name: string;
  planPath: string;
  workspacePath: string;
  selectedStyle: ReviewStyleId;
}

export interface ReviewBuildResult {
  root: string;
  planRevision: string;
  reviewRevision: string;
  htmlPath: string;
  mmPath: string;
}

export const REVIEW_STYLES: readonly ReviewStyleId[] = [
  'neutral-light',
  'neutral-dark',
  'editorial-light',
];
export const DEFAULT_REVIEW_STYLE: ReviewStyleId = 'neutral-light';
export const REVIEW_PAGE_TYPES_NAME = 'page-types.json';
export const REVIEW_COMMON_PATTERNS_NAME = 'common-page-types.json';
export const REVIEW_MARKER_NAME = '.sitemap-review-output.json';
export const REVIEW_MARKER_OWNER = 'sitemap-review';
export const REVIEW_SLOTS = ['header', 'navigation', 'canvas', 'inspector', 'status'] as const;

const REGION_KINDS: Record<string, true> = {
  navigation: true,
  content: true,
  media: true,
  list: true,
  form: true,
  action: true,
  footer: true,
};

function fail(message: string): never {
  throw new SitemapReviewError(EXIT.VALIDATION, message);
}

function mustBeObject(value: unknown, what: string): JsonObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(`${what} must be an object`);
  return value as JsonObject;
}

function checkNoExtraKeys(record: JsonObject, allowed: Record<string, true>, what: string): void {
  for (const key of Object.keys(record)) {
    if (allowed[key] !== true) fail(`${what} has unknown field "${key}"`);
  }
}

function checkRegion(region: unknown, what: string): SketchRegion {
  const record = mustBeObject(region, what);
  checkNoExtraKeys(record, { id: true, kind: true, label: true, note: true }, what);
  const { id, kind, label, note } = record;
  if (typeof id !== 'string' || !KEBAB_CASE.test(id)) {
    fail(`${what} needs a kebab-case id`);
  }
  if (typeof kind !== 'string' || REGION_KINDS[kind] !== true) {
    fail(`${what} needs a known region kind`);
  }
  if (typeof label !== 'string' || label.length === 0 || label.length > 200) {
    fail(`${what} needs a plain label of 1-200 characters`);
  }
  if (typeof note !== 'string' || note.length > 1000) {
    fail(`${what} needs a note of at most 1000 characters`);
  }
  return { id, kind: kind as RegionKind, label, note };
}

/** Validate one editable schematic; `what` names the template for errors. */
export function checkPageTypeSketch(sketch: unknown, what: string): PageTypeSketch {
  const record = mustBeObject(sketch, what);
  checkNoExtraKeys(record, { type: true, layout: true, regions: true }, what);
  const { type, layout, regions } = record;
  if (typeof type !== 'string' || type.length === 0) fail(`${what} needs a plan type label`);
  if (layout !== 'stack' && layout !== 'split') fail(`${what} needs layout "stack" or "split"`);
  if (!Array.isArray(regions)) fail(`${what} needs a regions array`);
  if (regions.length > 100) fail(`${what} allows at most 100 regions`);
  const seen = new Set<string>();
  const checked = regions.map((region, index) => {
    const checkedRegion = checkRegion(region, `${what} region ${index}`);
    if (seen.has(checkedRegion.id)) fail(`${what} has a duplicate region id "${checkedRegion.id}"`);
    seen.add(checkedRegion.id);
    return checkedRegion;
  });
  return { type, layout, regions: checked };
}

/** Parse and validate an editable per-type schematic document. */
export function parsePageTypeDocument(json: string, sourceLabel: string): PageTypeDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    fail(`${sourceLabel}: invalid JSON (${error instanceof Error ? error.message : String(error)})`);
  }
  const record = mustBeObject(parsed, `${sourceLabel}: document`);
  checkNoExtraKeys(record, { schemaVersion: true, templates: true }, sourceLabel);
  if (record.schemaVersion !== 1) fail(`${sourceLabel}: unsupported schemaVersion`);
  if (!Array.isArray(record.templates)) fail(`${sourceLabel}: templates must be an array`);
  const seen = new Set<string>();
  const templates = record.templates.map((template: unknown, index: number) => {
    const checked = checkPageTypeSketch(template, `${sourceLabel} template ${index}`);
    if (seen.has(checked.type)) fail(`${sourceLabel} has a duplicate type "${checked.type}"`);
    seen.add(checked.type);
    return checked;
  });
  return { schemaVersion: 1, templates };
}

/** Parse and validate the packaged common-pattern library. */
export function parseCommonPatterns(json: string, sourceLabel: string): CommonPatternLibrary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    fail(`${sourceLabel}: invalid JSON (${error instanceof Error ? error.message : String(error)})`);
  }
  const record = mustBeObject(parsed, `${sourceLabel}: document`);
  checkNoExtraKeys(record, { schemaVersion: true, patterns: true }, sourceLabel);
  if (record.schemaVersion !== 1) fail(`${sourceLabel}: unsupported schemaVersion`);
  if (!Array.isArray(record.patterns)) fail(`${sourceLabel}: patterns must be an array`);
  const seen = new Set<string>();
  const patterns = record.patterns.map((pattern: unknown, index: number) => {
    const fields = mustBeObject(pattern, `${sourceLabel} pattern ${index}`);
    checkNoExtraKeys(fields, { id: true, label: true, layout: true, regions: true }, `${sourceLabel} pattern ${index}`);
    const { id, label, layout, regions } = fields;
    if (typeof id !== 'string' || id.length === 0) fail(`${sourceLabel} pattern ${index} needs an id`);
    if (typeof label !== 'string' || label.length === 0) fail(`${sourceLabel} pattern ${index} needs a label`);
    const sketch = checkPageTypeSketch({ type: label, layout, regions }, `${sourceLabel} pattern "${id}"`);
    if (seen.has(id)) fail(`${sourceLabel} has a duplicate pattern id "${id}"`);
    seen.add(id);
    return { id, label, layout: sketch.layout, regions: sketch.regions };
  });
  return { schemaVersion: 1, patterns };
}

/** Parse and validate the review root descriptor. */
export function parseReviewWorkspace(json: string, sourceLabel: string): ReviewWorkspaceFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    fail(`${sourceLabel}: invalid JSON (${error instanceof Error ? error.message : String(error)})`);
  }
  const record = mustBeObject(parsed, `${sourceLabel}: document`);
  checkNoExtraKeys(
    record,
    { kind: true, schemaVersion: true, name: true, planPath: true, workspacePath: true, selectedStyle: true },
    sourceLabel,
  );
  if (record.kind !== REVIEW_DESCRIPTOR_KIND) fail(`${sourceLabel}: not a review workspace`);
  if (record.schemaVersion !== REVIEW_DESCRIPTOR_SCHEMA_VERSION)
    fail(`${sourceLabel}: unsupported schemaVersion`);
  for (const key of ['name', 'planPath', 'workspacePath'] as const) {
    if (typeof record[key] !== 'string' || (record[key] as string).length === 0) {
      fail(`${sourceLabel} needs a ${key}`);
    }
  }
  if (!REVIEW_STYLES.includes(record.selectedStyle as ReviewStyleId)) {
    fail(`${sourceLabel} needs a known selectedStyle`);
  }
  return {
    kind: REVIEW_DESCRIPTOR_KIND,
    schemaVersion: REVIEW_DESCRIPTOR_SCHEMA_VERSION,
    name: record.name as string,
    planPath: record.planPath as string,
    workspacePath: record.workspacePath as string,
    selectedStyle: record.selectedStyle as ReviewStyleId,
  };
}

export interface EditablePrimitiveSpec {
  /** Canonical dot path including the tier group, e.g. `primitive.color.canvas`. */
  path: string;
  /** Slash-relative token file under the style token directory. */
  file: string;
  kind: 'color' | 'dimension' | 'family';
  min?: number;
  max?: number;
  unit?: 'px';
  choices?: readonly (readonly string[])[];
}

const PRIMITIVE_FILE = 'tokens/primitive/base.tokens.json';

function colorSpec(path: string): EditablePrimitiveSpec {
  return { path, file: PRIMITIVE_FILE, kind: 'color' };
}

function dimensionSpec(path: string, min: number, max: number): EditablePrimitiveSpec {
  return { path, file: PRIMITIVE_FILE, kind: 'dimension', min, max, unit: 'px' };
}

/** The only token leaves a browser request may change, with accepted ranges. */
export const EDITABLE_PRIMITIVES: readonly EditablePrimitiveSpec[] = [
  colorSpec('primitive.color.canvas'),
  colorSpec('primitive.color.surface'),
  colorSpec('primitive.color.ink'),
  colorSpec('primitive.color.muted'),
  colorSpec('primitive.color.border'),
  colorSpec('primitive.color.accent'),
  colorSpec('primitive.color.error'),
  dimensionSpec('primitive.dimension.body-size', 12, 20),
  dimensionSpec('primitive.dimension.spacing-unit', 3, 8),
  dimensionSpec('primitive.dimension.radius', 0, 12),
  dimensionSpec('primitive.dimension.node-width', 176, 320),
  dimensionSpec('primitive.dimension.sibling-gap', 16, 64),
  dimensionSpec('primitive.dimension.level-gap', 32, 96),
  {
    path: 'primitive.font.family',
    file: PRIMITIVE_FILE,
    kind: 'family',
    choices: [
      ['system-ui', 'sans-serif'],
      ['Georgia', 'serif'],
      ['ui-monospace', 'monospace'],
    ],
  },
];

function editableSpec(style: string, path: string): EditablePrimitiveSpec {
  if (!REVIEW_STYLES.includes(style as ReviewStyleId)) fail(`unknown style "${style}"`);
  const spec = EDITABLE_PRIMITIVES.find((entry) => entry.path === path);
  if (spec === undefined) fail(`token "${path}" is not browser-editable`);
  return spec;
}

function checkFiniteNumber(value: unknown, what: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(`${what} must be a finite number`);
  return value;
}

export interface CheckedTokenEdit {
  spec: EditablePrimitiveSpec;
  record: JsonObject;
}

/**
 * Validate one browser token edit against the declared primitive contract.
 * Colors keep OKLCH components and drop any stale sRGB hex; dimensions keep
 * the required unit; families must match a curated stack exactly.
 */
export function checkTokenEdit(style: string, path: string, type: unknown, value: unknown): CheckedTokenEdit {
  const spec = editableSpec(style, path);
  if (spec.kind === 'color') {
    if (type !== 'color') fail(`token "${path}" needs $type "color"`);
    const record = mustBeObject(value, `token "${path}"`);
    if (record.colorSpace !== 'oklch') fail(`token "${path}" needs an OKLCH color value`);
    const components = record.components;
    if (!Array.isArray(components) || components.length !== 3) fail(`token "${path}" needs three OKLCH components`);
    const [l, c, h] = components.map((entry) => checkFiniteNumber(entry, `token "${path}" component`));
    if (l! < 0 || l! > 1 || c! < 0 || c! > 0.4 || h! < 0 || h! > 360) {
      fail(`token "${path}" components out of range (L 0-1, C 0-0.4, H 0-360)`);
    }
    if (record.alpha !== undefined && record.alpha !== 1) fail(`token "${path}" must stay opaque`);
    return { spec, record: { $value: { colorSpace: 'oklch', components: [l, c, h] }, $type: 'color' } };
  }
  if (spec.kind === 'dimension') {
    if (type !== 'dimension') fail(`token "${path}" needs $type "dimension"`);
    const record = mustBeObject(value, `token "${path}"`);
    const amount = checkFiniteNumber(record.value, `token "${path}" value`);
    if (record.unit !== 'px') fail(`token "${path}" needs unit "px"`);
    if (amount < (spec.min ?? 0) || amount > (spec.max ?? amount)) {
      fail(`token "${path}" out of range ${spec.min}-${spec.max}px`);
    }
    return { spec, record: { $value: { value: amount, unit: 'px' }, $type: 'dimension' } };
  }
  if (type !== 'fontFamily') fail(`token "${path}" needs $type "fontFamily"`);
  if (!Array.isArray(value)) fail(`token "${path}" needs a font family list`);
  const match = spec.choices?.some(
    (choice) => choice.length === value.length && choice.every((entry, index) => value[index] === entry),
  );
  if (match !== true) fail(`token "${path}" must be a curated system stack`);
  return { spec, record: { $value: [...value], $type: 'fontFamily' } };
}

/** Paths of the token file owning each editable leaf, per style token root. */
export function tokenFileForEdit(tokenRoot: string, spec: EditablePrimitiveSpec): string {
  return join(tokenRoot, ...spec.file.split('/'));
}

export interface CompiledStyle {
  css: string;
  cssNames: Record<string, string>;
}

/**
 * Load one style token tree, enforce tier/alias policy, and compile scoped
 * CSS custom properties. Throws a validation error naming the style on any
 * tier violation, unresolved alias, duplicate CSS name, or compiler failure.
 */
export async function compileStyleTokens(tokenRoot: string, style: ReviewStyleId): Promise<CompiledStyle> {
  let tree;
  try {
    tree = loadTokenTree(tokenRoot);
  } catch (error) {
    throw new SitemapReviewError(
      EXIT.VALIDATION,
      `style "${style}" tokens invalid (${error instanceof Error ? error.message : String(error)})`,
    );
  }
  const unresolved = tree.checkUnresolvedAliases();
  if (unresolved.length > 0) {
    throw new SitemapReviewError(EXIT.VALIDATION, `style "${style}" has unresolved aliases:\n${unresolved.join('\n')}`);
  }
  const rawViolations = tree.checkRawValueViolations();
  if (rawViolations.length > 0) {
    throw new SitemapReviewError(EXIT.VALIDATION, `style "${style}" breaks tier rules:\n${rawViolations.join('\n')}`);
  }
  const cssNames: Record<string, string> = {};
  const seen = new Set<string>();
  for (const path of flattenTokens(tree.merged).keys()) {
    const name = `--review-${path.replaceAll('.', '-')}`;
    if (seen.has(name)) {
      throw new SitemapReviewError(EXIT.VALIDATION, `style "${style}" has a CSS name collision at "${path}"`);
    }
    seen.add(name);
    cssNames[path] = name;
  }
  try {
    const { css } = await compileCssDictionary({
      tokens: tree.merged,
      selector: `[data-review-style="${style}"]`,
      cssNames,
      outputReferences: true,
      preserveUnits: true,
    });
    return { css, cssNames };
  } catch (error) {
    throw new SitemapReviewError(
      EXIT.VALIDATION,
      `style "${style}" failed to compile (${error instanceof Error ? error.message : String(error)})`,
    );
  }
}

/** Recursively sort object keys so revisions are stable across key order. */
export function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value !== null && typeof value === 'object') {
    const out: JsonObject = {};
    for (const key of Object.keys(value as JsonObject).sort()) {
      out[key] = canonicalJson((value as JsonObject)[key]);
    }
    return out;
  }
  return value;
}

/**
 * Review identity: structural revision plus selected style plus the sorted
 * slash-relative authored source path→content map under `src/`. Parsed JSON
 * sources are key-sorted; template/CSS/JS text is exact. Absolute paths,
 * timestamps and approvals never enter the hash.
 */
export function computeReviewRevision(input: {
  planRevision: string;
  selectedStyle: ReviewStyleId;
  sources: Map<string, string>;
}): string {
  const entries = [...input.sources.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const normalized: Record<string, unknown> = {};
  for (const [path, content] of entries) {
    if (path.endsWith('.json')) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch (error) {
        fail(`source "${path}" is not valid JSON (${error instanceof Error ? error.message : String(error)})`);
      }
      normalized[path] = canonicalJson(parsed);
    } else {
      normalized[path] = content;
    }
  }
  return sha256Hex(JSON.stringify({ planRevision: input.planRevision, selectedStyle: input.selectedStyle, sources: normalized }));
}

/** Default `common-page-types.json` pattern id for a plan type label (lookup only). */
export function defaultPatternId(type: string): string | undefined {
  const normalized = type.toLowerCase().trim();
  if (normalized === 'home' || normalized === 'landing') return 'landing';
  if (normalized === 'listing' || normalized === 'index' || normalized === 'product listing' || normalized === 'service list') {
    return 'listing';
  }
  if (normalized === 'detail' || normalized === 'product detail' || normalized === 'service detail') return 'detail';
  if (normalized === 'checkout step') return 'checkout';
  const direct = ['about', 'contact', 'support', 'article', 'pricing', 'booking', 'cart', 'confirmation'];
  if (direct.includes(normalized)) return normalized;
  return undefined;
}

/** Generic proposed schematic for types with no library pattern. */
export function genericSketch(type: string, note: string): PageTypeSketch {
  const regions: SketchRegion[] = [
    { id: 'navigation', kind: 'navigation', label: 'Navigation', note: '' },
    { id: 'main-information', kind: 'content', label: 'Main information', note },
    { id: 'primary-action', kind: 'action', label: 'Primary action', note: '' },
    { id: 'footer', kind: 'footer', label: 'Footer', note: '' },
  ];
  return { type, layout: 'stack', regions };
}

/** Validate a style shell: exactly one of each required named slot. */
export function checkStyleShell(template: string, style: ReviewStyleId): void {
  for (const slot of ['header', 'navigation', 'canvas', 'inspector', 'status'] as const) {
    const matches = template.split(`data-review-slot="${slot}"`).length - 1;
    if (matches !== 1) {
      fail(`style "${style}" template needs exactly one "${slot}" slot, found ${matches}`);
    }
  }
  const mainIds = template.split('id="review-main"').length - 1;
  if (mainIds !== 1) {
    fail(`style "${style}" template needs exactly one "review-main" main landmark, found ${mainIds}`);
  }
}

const REQUIRED_DOCUMENT_PARTS = ['header', 'navigation', 'canvas', 'inspector', 'status'] as const;
const REQUIRED_DOCUMENT_IDS = [
  'draft-state',
  'action-save',
  'action-export',
  'action-reset',
  'action-download',
  'action-download-html',
  'actions-live',
  'actions-snapshot',
  'tab-sitemap',
  'tab-types',
  'tab-journeys',
  'review-panel-sitemap',
  'review-panel-types',
  'review-panel-journeys',
  'region-add',
  'region-label',
  'region-kind',
  'region-note',
  'region-label-error',
  'region-note-error',
  'style-select',
  'import-presentation',
  'import-presentation-error',
  'save-outcome',
] as const;
const REQUIRED_DOCUMENT_TEMPLATES = [
  'review-outline-node',
  'review-map-row',
  'review-region',
  'review-journey-step',
  'review-color-field',
  'review-dimension-field',
  'review-family-field',
] as const;

/** Validate the authored review document: one of each part, stable hook, and item template. */
export function checkReviewDocument(document: string): void {
  for (const part of REQUIRED_DOCUMENT_PARTS) {
    const matches = document.split(`data-review-part="${part}"`).length - 1;
    if (matches !== 1) {
      fail(`review document needs exactly one "${part}" part, found ${matches}`);
    }
  }
  for (const id of REQUIRED_DOCUMENT_IDS) {
    const matches = document.split(`id="${id}"`).length - 1;
    if (matches !== 1) {
      fail(`review document needs exactly one id "${id}", found ${matches}`);
    }
  }
  for (const id of REQUIRED_DOCUMENT_TEMPLATES) {
    const matches = document.split(`<template id="${id}"`).length - 1;
    if (matches !== 1) {
      fail(`review document needs exactly one template "${id}", found ${matches}`);
    }
  }
}

/** Packaged review foundations under a skill package root. */
export function foundationDir(packageRoot: string): string {
  return join(packageRoot, 'assets', 'sitemap-review', 'workspace');
}

/** Read a packaged foundation text asset, failing closed when absent. */
export function readFoundationAsset(packageRoot: string, rel: string): string {
  const abs = join(foundationDir(packageRoot), ...rel.split('/'));
  try {
    return readFileSync(abs, 'utf8');
  } catch (error) {
    throw new SitemapReviewError(
      EXIT.GENERIC,
      `review foundation missing: ${rel} (${error instanceof Error ? error.message : String(error)})`,
    );
  }
}

/** Apply a checked token edit to a parsed token file tree in place. */
export function applyCheckedEdit(tree: JsonObject, path: string, record: JsonObject): void {
  setTokenLeaf(tree, path.split('.'), record);
}
