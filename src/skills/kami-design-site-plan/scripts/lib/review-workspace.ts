/**
 * Organized review workspaces under a consumer design hub.
 *
 * A review root (`<hub>/plans/<name>/review/`) holds authored presentation
 * sources under `src/` and disposable generated output under `public/`.
 * Snapshots are immutable exports; the hub index links them.
 */
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, parse as parsePath, relative, resolve, sep } from 'node:path';
import { EXIT } from '../../../../shared/exit-codes.js';
import { sha256Hex } from '../../../../shared/guard.js';
import { loadTokenTree, walkTokenLeaves } from '../../../../shared/tokens.js';
import { parseWebsitePlan, websitePlanMetadata, type WebsitePlanMetadata } from '../../../../shared/website-plan.js';
import {
  EDITABLE_PRIMITIVES,
  checkPageTypeSketch,
  checkReviewDocument,
  checkStyleShell,
  compileStyleTokens,
  computeReviewRevision,
  DEFAULT_REVIEW_STYLE,
  defaultPatternId,
  foundationDir,
  genericSketch,
  parseCommonPatterns,
  parsePageTypeDocument,
  parseReviewWorkspace,
  REVIEW_COMMON_PATTERNS_NAME,
  REVIEW_JSON_NAME,
  REVIEW_MARKER_NAME,
  REVIEW_MARKER_OWNER,
  REVIEW_PAGE_TYPES_NAME,
  REVIEW_STYLES,
  type CommonPatternLibrary,
  type PageTypeDocument,
  type ReviewBuildResult,
  type ReviewStyleId,
  type ReviewWorkspaceFile,
} from './review-presentation.js';
import { renderSitemapHtml, renderSitemapMm, SitemapReviewError, type ReviewDocumentAssets, type SitemapPresentation } from './review.js';

const WORKSPACE_MARKER = 'workspace.md';

function fail(code: (typeof EXIT)[keyof typeof EXIT], message: string, options?: ErrorOptions): never {
  throw new SitemapReviewError(code, message, options);
}

function slash(path: string): string {
  return path.split(sep).join('/');
}

function canonicalize(path: string): string {
  return resolve(path);
}

/** Mirror the scaffold ownership pattern: refuse roots, home tree, skill tree, symlinks, occupied roots. */
export function checkRoot(resolvedDest: string, skillCanonical: string | undefined): void {
  const canonicalDest = canonicalize(resolvedDest);
  if (canonicalDest === parsePath(canonicalDest).root) {
    fail(EXIT.REFUSAL, `refusing to publish review workspace at filesystem root: ${canonicalDest}`);
  }
  if (canonicalDest === canonicalize(homedir())) {
    fail(EXIT.REFUSAL, `refusing to publish review workspace at home directory: ${canonicalDest}`);
  }
  if (skillCanonical !== undefined && isWithin(canonicalDest, skillCanonical)) {
    fail(EXIT.REFUSAL, `refusing to publish review workspace inside the installed skill directory: ${canonicalDest}`);
  }
  let stat;
  try {
    stat = lstatSync(resolvedDest);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
    fail(EXIT.GENERIC, `review destination check failed: ${resolvedDest}`, { cause: error });
  }
  if (stat!.isSymbolicLink()) fail(EXIT.REFUSAL, `refusing symlinked review destination: ${resolvedDest}`);
  if (!stat!.isDirectory()) fail(EXIT.REFUSAL, `review destination is not a directory: ${resolvedDest}`);
  if (readdirSync(resolvedDest).length > 0) {
    fail(EXIT.REFUSAL, `review destination is not empty: ${resolvedDest}`);
  }
}

/** Guard for opening an existing review root: same unsafe-path refusals, occupancy allowed. */
export function checkExistingRoot(resolvedDest: string): void {
  const canonicalDest = canonicalize(resolvedDest);
  if (canonicalDest === parsePath(canonicalDest).root) {
    fail(EXIT.REFUSAL, `refusing to open review workspace at filesystem root: ${canonicalDest}`);
  }
  if (canonicalDest === canonicalize(homedir())) {
    fail(EXIT.REFUSAL, `refusing to open review workspace at home directory: ${canonicalDest}`);
  }
  let stat;
  try {
    stat = lstatSync(resolvedDest);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      fail(EXIT.REFUSAL, `review workspace does not exist: ${resolvedDest}`);
    }
    fail(EXIT.GENERIC, `review destination check failed: ${resolvedDest}`, { cause: error });
  }
  if (stat!.isSymbolicLink()) fail(EXIT.REFUSAL, `refusing symlinked review workspace: ${resolvedDest}`);
  if (!stat!.isDirectory()) fail(EXIT.REFUSAL, `review workspace is not a directory: ${resolvedDest}`);
}

function isWithin(child: string, parent: string): boolean {
  const c = child.toLowerCase();
  const p = parent.toLowerCase();
  if (c === p) return true;
  const prefix = p.endsWith(sep) ? p : `${p}${sep}`;
  return c.startsWith(prefix);
}

/** Every ancestor that exists must be a real directory; prepares missing parents. */
function prepareParents(dir: string): void {
  const chain: string[] = [];
  let current = resolve(dir);
  while (current !== parsePath(current).root) {
    chain.unshift(current);
    current = dirname(current);
  }
  for (const ancestor of chain) {
    let stat;
    try {
      stat = lstatSync(ancestor);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        fail(EXIT.GENERIC, `review destination check failed: ${ancestor}`, { cause: error });
      }
      continue;
    }
    if (stat!.isSymbolicLink()) fail(EXIT.REFUSAL, `refusing symlinked review ancestor: ${ancestor}`);
    if (!stat!.isDirectory()) fail(EXIT.REFUSAL, `review ancestor is not a directory: ${ancestor}`);
  }
  mkdirSync(dir, { recursive: true });
}

/** Recursively copy regular files, rejecting symlinks and non-regular files. */
export function copyRegularTree(srcDir: string, destDir: string, label: string): void {
  let stat;
  try {
    stat = lstatSync(srcDir);
  } catch (error) {
    fail(EXIT.GENERIC, `review resource missing: ${label}`, { cause: error });
  }
  if (stat!.isSymbolicLink() || !stat!.isDirectory()) {
    fail(EXIT.GENERIC, `review resource is not a directory: ${label}`);
  }
  mkdirSync(destDir, { recursive: true });
  const walk = (current: string, target: string): void => {
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch (error) {
      fail(EXIT.GENERIC, `review copy failed: ${current}`, { cause: error });
    }
    for (const entry of entries!) {
      const abs = join(current, entry.name);
      const dest = join(target, entry.name);
      if (entry.isSymbolicLink()) {
        fail(EXIT.GENERIC, `review copy failed: symlink in sources: ${abs}`);
      } else if (entry.isDirectory()) {
        walk(abs, dest);
      } else if (entry.isFile()) {
        try {
          mkdirSync(dirname(dest), { recursive: true });
          writeFileSync(dest, readFileSync(abs));
        } catch (error) {
          fail(EXIT.GENERIC, `review copy failed: ${abs} -> ${dest}`, { cause: error });
        }
      } else {
        fail(EXIT.GENERIC, `review copy failed: non-regular file: ${abs}`);
      }
    }
  };
  walk(srcDir, destDir);
}

function readText(abs: string, label: string): string {
  try {
    return readFileSync(abs, 'utf8');
  } catch (error) {
    fail(EXIT.VALIDATION, `cannot read ${label} (${error instanceof Error ? error.message : String(error)})`, { cause: error });
  }
}

function readPlan(planAbs: string): WebsitePlanMetadata {
  let markdown: string;
  try {
    markdown = readFileSync(planAbs, 'utf8');
  } catch (error) {
    fail(EXIT.VALIDATION, `cannot read plan (${error instanceof Error ? error.message : String(error)})`, { cause: error });
  }
  try {
    return websitePlanMetadata(parseWebsitePlan(markdown!, planAbs));
  } catch (error) {
    if (error instanceof SitemapReviewError) throw error;
    fail(EXIT.VALIDATION, error instanceof Error ? error.message : String(error));
  }
}

export function deriveReviewName(planPath: string, explicitName?: string): string {
  if (explicitName !== undefined) {
    const name = explicitName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (name === '') fail(EXIT.USAGE, 'review --name produced an empty name');
    return name;
  }
  const base = basename(planPath).replace(/\.md$/i, '');
  const name = base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (name === '') fail(EXIT.USAGE, 'cannot derive a review name from the plan filename; pass --name');
  return name;
}

export interface LoadedWorkspace {
  descriptor: ReviewWorkspaceFile;
  root: string;
  srcDir: string;
  publicDir: string;
  plan: WebsitePlanMetadata;
  planAbs: string;
  pageTypes: PageTypeDocument;
  patterns: CommonPatternLibrary;
  shells: Record<ReviewStyleId, string>;
  tokenCss: Record<ReviewStyleId, string>;
  cssNames: Record<string, string>;
}

/** Load, validate and compile every workspace input. Throws before any write. */
export async function loadWorkspace(root: string): Promise<LoadedWorkspace> {
  const rootAbs = resolve(root);
  const descriptor = parseReviewWorkspace(readText(join(rootAbs, REVIEW_JSON_NAME), 'review descriptor'), 'review.json');
  const srcDir = join(rootAbs, 'src');
  const publicDir = join(rootAbs, 'public');
  const planAbs = resolve(rootAbs, descriptor.planPath);
  if (!isOutside(planAbs, rootAbs)) {
    fail(EXIT.REFUSAL, `review plan must remain outside the replaceable review root: ${planAbs}`);
  }
  const plan = readPlan(planAbs);
  const pageTypes = parsePageTypeDocument(readText(join(srcDir, REVIEW_PAGE_TYPES_NAME), 'page types'), 'page-types.json');
  const patterns = parseCommonPatterns(readText(join(srcDir, REVIEW_COMMON_PATTERNS_NAME), 'common patterns'), 'common-page-types.json');
  const shells = {} as Record<ReviewStyleId, string>;
  const tokenCss = {} as Record<ReviewStyleId, string>;
  let cssNames: Record<string, string> = {};
  for (const style of REVIEW_STYLES) {
    const shellPath = join(srcDir, 'styles', style, 'template.html');
    const shell = readText(shellPath, `style template "${style}"`);
    checkStyleShell(shell, style);
    shells[style] = shell;
    const compiled = await compileStyleTokens(join(srcDir, 'styles', style, 'tokens'), style);
    tokenCss[style] = compiled.css;
    cssNames = compiled.cssNames;
  }
  checkReviewDocument(readText(join(srcDir, 'review-document.html'), 'review document'));
  return { descriptor, root: rootAbs, srcDir, publicDir, plan, planAbs, pageTypes, patterns, shells, tokenCss, cssNames };
}

function isOutside(target: string, root: string): boolean {
  const relativePath = relative(root, target);
  return relativePath === '' ? false : relativePath === '..' || relativePath.startsWith(`..${sep}`);
}

/** Slash-relative map of every authored source file under `src/` for revisioning. */
function collectSources(srcDir: string): Map<string, string> {
  const sources = new Map<string, string>();
  const walk = (current: string): void => {
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch (error) {
      fail(EXIT.VALIDATION, `cannot read review sources (${error instanceof Error ? error.message : String(error)})`, { cause: error });
    }
    for (const entry of entries!) {
      const abs = join(current, entry.name);
      if (entry.isSymbolicLink()) fail(EXIT.VALIDATION, `review sources contain a symlink: ${abs}`);
      else if (entry.isDirectory()) walk(abs);
      else if (entry.isFile()) sources.set(slash(relative(srcDir, abs)), readText(abs, `review source "${entry.name}"`));
      else fail(EXIT.VALIDATION, `review sources contain a non-regular file: ${abs}`);
    }
  };
  walk(srcDir);
  return sources;
}

export function computeLoadedRevision(loaded: LoadedWorkspace): string {
  return computeReviewRevision({
    planRevision: loaded.plan.planRevision,
    selectedStyle: loaded.descriptor.selectedStyle,
    sources: collectSources(loaded.srcDir),
  });
}

export function savedTokensFor(loaded: LoadedWorkspace): PresentationData['styleTokens'] {
  const out: PresentationData['styleTokens'] = {};
  for (const style of REVIEW_STYLES) {
    out[style] = extractEditableValues(join(loaded.srcDir, 'styles', style, 'tokens'));
  }
  return out;
}

function extractEditableValues(tokenRoot: string): Record<string, { $value: unknown; $type: string }> {
  const tree = loadTokenTree(tokenRoot);
  const wanted = new Set(EDITABLE_PRIMITIVES.map((spec) => spec.path));
  const out: Record<string, { $value: unknown; $type: string }> = {};
  walkTokenLeaves(tree.merged, '.', (path, record) => {
    if (!wanted.has(path)) return;
    out[path] = {
      $value: structuredClone(record.$value),
      $type: typeof record.$type === 'string' ? record.$type : 'string',
    };
  });
  return out;
}

/** Refuse publication when an internal type lacks a saved schematic template. */
export function requireSavedTemplates(loaded: LoadedWorkspace): void {
  const saved = new Set(loaded.pageTypes.templates.map((template) => template.type));
  const missing: string[] = [];
  for (const page of loaded.plan.pages) {
    if (page.external !== undefined) continue;
    if (!saved.has(page.type) && !missing.includes(page.type)) missing.push(page.type);
  }
  if (missing.length > 0) {
    fail(EXIT.VALIDATION, `review has no saved schematic for type${missing.length === 1 ? '' : 's'}: ${missing.join(', ')}`);
  }
}

interface PublicMarker {
  owner: string;
  schemaVersion: 1;
  files: Record<string, string>;
}

function readPublicMarker(publicDir: string): PublicMarker | undefined {
  const abs = join(publicDir, REVIEW_MARKER_NAME);
  if (!existsSync(abs)) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(abs, 'utf8'));
  } catch (error) {
    fail(EXIT.REFUSAL, `review output marker is not valid JSON: ${abs}`, { cause: error });
  }
  const record = parsed as PublicMarker;
  if (record.owner !== REVIEW_MARKER_OWNER || record.schemaVersion !== 1 || typeof record.files !== 'object') {
    fail(EXIT.REFUSAL, `review output is not owned by this review: ${abs}`);
  }
  return record;
}

function checkPublicTree(publicDir: string, marker: PublicMarker | undefined): void {
  if (marker === undefined) {
    if (existsSync(publicDir) && readdirSync(publicDir).length > 0) {
      fail(EXIT.REFUSAL, `refusing to replace unowned review output: ${publicDir}`);
    }
    return;
  }
  const actual: Record<string, string> = {};
  for (const entry of readdirSync(publicDir, { withFileTypes: true })) {
    if (entry.name === REVIEW_MARKER_NAME) continue;
    const abs = join(publicDir, entry.name);
    if (!entry.isFile()) fail(EXIT.REFUSAL, `unexpected review output entry: ${abs}`);
    actual[slash(entry.name)] = sha256Hex(readFileSync(abs));
  }
  const expectedKeys = Object.keys(marker.files).sort();
  const actualKeys = Object.keys(actual).sort();
  if (expectedKeys.join('\0') !== actualKeys.join('\0')) {
    fail(EXIT.REFUSAL, `review output changed outside this review: ${publicDir}`);
  }
  for (const key of expectedKeys) {
    if (actual[key] !== marker.files[key]) fail(EXIT.REFUSAL, `review output file was hand-edited: ${key}`);
  }
}

export interface ScaffoldOptions {
  planPath: string;
  workspace: string;
  name?: string;
  packageRoot: string;
  skillRoot?: string;
}

/** Generate an editable page-type document for every distinct internal type. */
export function generatePageTypes(plan: WebsitePlanMetadata, patterns: CommonPatternLibrary): PageTypeDocument {
  const seen = new Map<string, WebsitePlanMetadata['pages'][number]>();
  for (const page of plan.pages) {
    if (page.external !== undefined) continue;
    if (!seen.has(page.type)) seen.set(page.type, page);
  }
  const byId = new Map(patterns.patterns.map((pattern) => [pattern.id, pattern] as const));
  const templates = [...seen.entries()].map(([type, first]) => {
    const patternId = defaultPatternId(type);
    const pattern = patternId === undefined ? undefined : byId.get(patternId);
    if (pattern !== undefined) {
      return checkPageTypeSketch(
        { type, layout: pattern.layout, regions: pattern.regions.map((region) => ({ ...region })) },
        `generated type "${type}"`,
      );
    }
    const note = typeof first.content === 'string' ? first.content.slice(0, 1000) : '';
    const sketch = genericSketch(type, note);
    sketch.regions = sketch.regions.map((region) =>
      region.id === 'main-information' ? { ...region, note } : region,
    );
    return checkPageTypeSketch(sketch, `generated type "${type}"`);
  });
  return { schemaVersion: 1, templates };
}

export interface PresentationData {
  shells: Record<ReviewStyleId, string>;
  tokenCss: Record<ReviewStyleId, string>;
  cssNames: Record<string, string>;
  selectedStyle: ReviewStyleId;
  commonPatterns: CommonPatternLibrary;
  pageTypes: PageTypeDocument;
  styleTokens: Record<string, Record<string, { $value: unknown; $type: string }>>;
  reviewRevision: string;
}
function assemblePresentation(
  loaded: LoadedWorkspace,
  reviewRevision: string,
  styleTokens: PresentationData['styleTokens'],
): PresentationData {
  return {
    shells: loaded.shells,
    tokenCss: loaded.tokenCss,
    cssNames: loaded.cssNames,
    selectedStyle: loaded.descriptor.selectedStyle,
    commonPatterns: loaded.patterns,
    pageTypes: loaded.pageTypes,
    styleTokens,
    reviewRevision,
  };
}

function sourceRefFor(fromDir: string, planAbs: string): string {
  return slash(relative(fromDir, planAbs));
}

function toPresentation(loaded: LoadedWorkspace, reviewRevision: string, savedTokens: PresentationData['styleTokens']): SitemapPresentation {
  const presentation = assemblePresentation(loaded, reviewRevision, savedTokens);
  return {
    shells: presentation.shells,
    tokenCss: presentation.tokenCss,
    cssNames: presentation.cssNames,
    selectedStyle: presentation.selectedStyle,
    commonPatterns: presentation.commonPatterns,
    pageTypes: presentation.pageTypes,
    styleTokens: savedTokens,
    reviewRevision,
  };
}

function renderLoaded(
  loaded: LoadedWorkspace,
  reviewRevision: string,
  savedTokens: PresentationData['styleTokens'],
  assets: ReviewDocumentAssets,
  mode: 'snapshot' | 'live',
): { html: string; mm: string } {
  const html = renderSitemapHtml({
    plan: loaded.plan,
    sourceRef: sourceRefFor(loaded.publicDir, loaded.planAbs),
    presentation: toPresentation(loaded, reviewRevision, savedTokens),
    assets,
    mode,
  });
  const mm = renderSitemapMm(loaded.plan, sourceRefFor(loaded.publicDir, loaded.planAbs));
  return { html, mm };
}

export function foundationAssets(srcDir: string): ReviewDocumentAssets {
  const uiDir = join(srcDir, 'ui');
  const vendorDir = join(uiDir, 'vendor', 'basecoat-1.1.0');
  return {
    css: readText(join(srcDir, 'review.css'), 'foundation review.css'),
    js: readText(join(srcDir, 'review.js'), 'foundation review.js'),
    document: readText(join(srcDir, 'review-document.html'), 'foundation review-document.html'),
    sharedCss: readText(join(uiDir, 'presentation.css'), 'foundation ui presentation.css'),
    vendorCss: readText(join(vendorDir, 'basecoat.cdn.min.css'), 'foundation vendor stylesheet'),
    vendorRuntime: readText(join(vendorDir, 'basecoat.min.js'), 'foundation vendor runtime'),
    vendorTabs: readText(join(vendorDir, 'tabs.min.js'), 'foundation vendor tabs controller'),
  };
}

function writeMarker(publicDir: string, files: Record<string, string>): void {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(files).sort()) sorted[key] = files[key]!;
  writeFileSync(join(publicDir, REVIEW_MARKER_NAME), `${JSON.stringify({ owner: REVIEW_MARKER_OWNER, schemaVersion: 1, files: sorted }, null, 2)}\n`, 'utf8');
}

function publishPublicDir(loaded: LoadedWorkspace, reviewRevision: string): { htmlPath: string; mmPath: string } {
  requireSavedTemplates(loaded);
  const savedTokens = savedTokensFor(loaded);
  const assets = foundationAssets(loaded.srcDir);
  const { html, mm } = renderLoaded(loaded, reviewRevision, savedTokens, assets, 'snapshot');
  checkPublicTree(loaded.publicDir, existsSync(loaded.publicDir) ? readPublicMarker(loaded.publicDir) : undefined);
  const staging = mkdtempSync(join(dirname(loaded.publicDir), '.sitemap-review-build-'));
  try {
    writeFileSync(join(staging, 'sitemap.html'), html);
    writeFileSync(join(staging, 'sitemap.mm'), mm);
    writeMarker(staging, { 'sitemap.html': sha256Hex(html), 'sitemap.mm': sha256Hex(mm) });
    if (existsSync(loaded.publicDir)) rmSync(loaded.publicDir, { recursive: true });
    renameSync(staging, loaded.publicDir);
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
  return { htmlPath: join(loaded.publicDir, 'sitemap.html'), mmPath: join(loaded.publicDir, 'sitemap.mm') };
}

export async function buildReviewWorkspace(root: string): Promise<ReviewBuildResult> {
  const loaded = await loadWorkspace(root);
  const reviewRevision = computeLoadedRevision(loaded);
  const { htmlPath, mmPath } = publishPublicDir(loaded, reviewRevision);
  refreshHubBlock(loaded, reviewRevision);
  return { root: loaded.root, planRevision: loaded.plan.planRevision, reviewRevision, htmlPath, mmPath };
}

/** Refresh the hub block after build when the hub exists; scaffold always creates it. */
function refreshHubBlock(loaded: LoadedWorkspace, reviewRevision: string): void {
  const workspaceAbs = resolve(loaded.root, loaded.descriptor.workspacePath);
  const abs = hubPath(workspaceAbs);
  if (!existsSync(abs)) return;
  const content = readFileSync(abs, 'utf8');
  const { start, end } = blockMarkers(loaded.descriptor.name);
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);
  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    fail(EXIT.REFUSAL, `review hub block is malformed: ${abs}`);
  }
  const block = renderHubBlock(loaded, reviewRevision);
  writeFileSync(abs, `${content.slice(0, startIndex)}${block}${content.slice(endIndex + end.length)}`, 'utf8');
}

function copyFoundation(packageRoot: string, srcDir: string): void {
  const from = foundationDir(packageRoot);
  copyRegularTree(from, srcDir, 'review foundation');
  for (const style of REVIEW_STYLES) {
    checkStyleShell(readText(join(srcDir, 'styles', style, 'template.html'), `style template "${style}"`), style);
  }
  parseCommonPatterns(readText(join(srcDir, REVIEW_COMMON_PATTERNS_NAME), 'common patterns'), 'common patterns');
}

export async function scaffoldReviewWorkspace(options: ScaffoldOptions): Promise<ReviewBuildResult> {
  const planAbs = resolve(options.planPath);
  const workspaceAbs = resolve(options.workspace);
  const name = deriveReviewName(planAbs, options.name);
  if (options.skillRoot !== undefined) {
    const skillCanonical = canonicalize(resolve(options.skillRoot));
    if (isWithin(workspaceAbs, skillCanonical) || workspaceAbs === skillCanonical) {
      fail(EXIT.REFUSAL, `refusing to scaffold review workspace inside the installed skill directory: ${workspaceAbs}`);
    }
  }
  const plan = readPlan(planAbs);
  const root = join(workspaceAbs, 'plans', name, 'review');
  if (!isOutside(planAbs, root)) {
    fail(EXIT.REFUSAL, `review plan must remain outside the replaceable review root: ${planAbs}`);
  }
  checkRoot(root, options.skillRoot === undefined ? undefined : canonicalize(resolve(options.skillRoot)));
  prepareParents(root);
  const staging = mkdtempSync(join(dirname(root), '.sitemap-review-scaffold-'));
  try {
    const stagingSrc = join(staging, 'src');
    mkdirSync(stagingSrc, { recursive: true });
    copyFoundation(options.packageRoot, stagingSrc);
    const patterns = parseCommonPatterns(readText(join(stagingSrc, REVIEW_COMMON_PATTERNS_NAME), 'common patterns'), 'common patterns');
    const pageTypes = generatePageTypes(plan, patterns);
    writeFileSync(join(stagingSrc, REVIEW_PAGE_TYPES_NAME), `${JSON.stringify(pageTypes, null, 2)}\n`, 'utf8');
    const descriptor = {
      kind: 'sitemap-review-workspace',
      schemaVersion: 1,
      name,
      planPath: slash(relative(root, planAbs)),
      workspacePath: slash(relative(root, workspaceAbs)),
      selectedStyle: DEFAULT_REVIEW_STYLE,
    };
    parseReviewWorkspace(JSON.stringify(descriptor), 'review descriptor');
    writeFileSync(join(staging, REVIEW_JSON_NAME), `${JSON.stringify(descriptor, null, 2)}\n`, 'utf8');
    checkRoot(root, options.skillRoot === undefined ? undefined : canonicalize(resolve(options.skillRoot)));
    if (existsSync(root)) rmdirSync(root);
    renameSync(staging, root);
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
  writeHubBlock(workspaceAbs, name, options.packageRoot);
  return buildReviewWorkspace(root);
}

export async function exportSitemapReview(options: { root: string; outDir?: string }): Promise<ReviewBuildResult> {
  const loaded = await loadWorkspace(options.root);
  requireSavedTemplates(loaded);
  const reviewRevision = computeLoadedRevision(loaded);
  const savedTokens = savedTokensFor(loaded);
  const assets = foundationAssets(loaded.srcDir);
  const defaultOut = join(loaded.root, '..', '..', '..', 'reviews', loaded.descriptor.name, reviewRevision);
  const outAbs = resolve(options.outDir ?? defaultOut);
  if (!isOutside(outAbs, loaded.root)) {
    fail(EXIT.REFUSAL, `export destination must be outside the review root: ${outAbs}`);
  }
  checkRoot(outAbs, undefined);
  prepareParents(dirname(outAbs));
  const html = renderSitemapHtml({
    plan: loaded.plan,
    sourceRef: slash(relative(outAbs, loaded.planAbs)),
    presentation: toPresentation(loaded, reviewRevision, savedTokens),
    assets,
    mode: 'snapshot',
  });
  const mm = renderSitemapMm(loaded.plan, slash(relative(outAbs, loaded.planAbs)));
  const staging = mkdtempSync(join(dirname(outAbs), '.sitemap-review-export-'));
  try {
    writeFileSync(join(staging, 'sitemap.html'), html);
    writeFileSync(join(staging, 'sitemap.mm'), mm);
    checkRoot(outAbs, undefined);
    renameSync(staging, outAbs);
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
  appendSnapshotLink(loaded, reviewRevision);
  return {
    root: loaded.root,
    planRevision: loaded.plan.planRevision,
    reviewRevision,
    htmlPath: join(outAbs, 'sitemap.html'),
    mmPath: join(outAbs, 'sitemap.mm'),
  };
}

function hubPath(workspaceAbs: string): string {
  return join(workspaceAbs, WORKSPACE_MARKER);
}

function blockMarkers(name: string): { start: string; end: string } {
  return { start: `<!-- sitemap-review:${name}:start -->`, end: `<!-- sitemap-review:${name}:end -->` };
}

/** Create the hub index from the packaged template when absent. */
export function ensureHubIndex(workspaceAbs: string, packageRoot: string): string {
  const abs = hubPath(workspaceAbs);
  if (existsSync(abs)) return abs;
  prepareParents(workspaceAbs);
  const candidates = [
    join(packageRoot, 'templates', 'design-workspace', 'workspace.md'),
    join(packageRoot, '..', '..', 'shared', 'templates', 'design-workspace', 'workspace.md'),
  ];
  const template = candidates.find((candidate) => existsSync(candidate));
  if (template === undefined) {
    fail(EXIT.GENERIC, `review hub template missing under: ${packageRoot}`);
  }
  let content: string;
  try {
    content = readFileSync(template!, 'utf8');
  } catch (error) {
    fail(EXIT.GENERIC, `review hub template missing: ${template}`, { cause: error });
  }
  writeFileSync(abs, content!.endsWith('\n') ? content! : `${content!}\n`, 'utf8');
  return abs;
}

function snapshotEntries(workspaceAbs: string, name: string): string[] {
  const dir = join(workspaceAbs, 'reviews', name);
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries
    .filter((entry) => existsSync(join(dir, entry, 'sitemap.html')) && existsSync(join(dir, entry, 'sitemap.mm')))
    .sort();
}

function renderHubBlock(loaded: LoadedWorkspace, reviewRevision: string): string {
  const { start, end } = blockMarkers(loaded.descriptor.name);
  const hubAbs = resolve(loaded.root, loaded.descriptor.workspacePath);
  const rel = (abs: string): string => slash(relative(hubAbs, abs));
  const lines = [start];
  lines.push(`- Plan: [${rel(loaded.planAbs)}](${rel(loaded.planAbs)}) (revision \`${loaded.plan.planRevision}\`)`);
  lines.push(`- Review: [${rel(loaded.root)}/](${rel(loaded.root)}/) (style \`${loaded.descriptor.selectedStyle}\`)`);
  lines.push(`- Public review: [sitemap.html](${rel(join(loaded.root, 'public', 'sitemap.html'))}) (review \`${reviewRevision}\`)`);
  for (const entry of snapshotEntries(hubAbs, loaded.descriptor.name)) {
    const html = rel(join(hubAbs, 'reviews', loaded.descriptor.name, entry, 'sitemap.html'));
    const mm = rel(join(hubAbs, 'reviews', loaded.descriptor.name, entry, 'sitemap.mm'));
    lines.push(`- Snapshot \`${entry}\`: [sitemap.html](${html}) · [sitemap.mm](${mm})`);
  }
  lines.push(end);
  return lines.join('\n');
}

/** Maintain only the delimited review block; preserve all other hub text. */
export function writeHubBlock(workspaceAbs: string, name: string, packageRoot: string): void {
  const abs = ensureHubIndex(workspaceAbs, packageRoot);
  const content = readFileSync(abs, 'utf8');
  const { start, end } = blockMarkers(name);
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);
  if (startIndex !== -1 && (endIndex === -1 || endIndex < startIndex)) {
    fail(EXIT.REFUSAL, `review hub block is malformed: ${abs}`);
  }
  if (startIndex !== -1) return;
  const block = `${start}\n- Review: [plans/${name}/review/](plans/${name}/review/)\n${end}`;
  const base = content.endsWith('\n') ? content : `${content}\n`;
  const heading = '## Reviews';
  const headingIndex = base.indexOf(heading);
  if (headingIndex === -1) {
    writeFileSync(abs, `${base}\n${heading}\n\n${block}\n`, 'utf8');
    return;
  }
  const afterHeading = base.slice(headingIndex);
  const nextHeading = afterHeading.search(/\n## /);
  if (nextHeading === -1) {
    writeFileSync(abs, `${base}\n${block}\n`, 'utf8');
    return;
  }
  const insertAt = headingIndex + nextHeading + 1;
  writeFileSync(abs, `${base.slice(0, insertAt)}${block}\n\n${base.slice(insertAt)}`, 'utf8');
}

function appendSnapshotLink(loaded: LoadedWorkspace, reviewRevision: string): void {
  const workspaceAbs = resolve(loaded.root, loaded.descriptor.workspacePath);
  const abs = hubPath(workspaceAbs);
  if (!existsSync(abs)) return;
  const content = readFileSync(abs, 'utf8');
  const { start, end } = blockMarkers(loaded.descriptor.name);
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);
  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    fail(EXIT.REFUSAL, `review hub block is malformed: ${abs}`);
  }
  const block = renderHubBlock(loaded, reviewRevision);
  writeFileSync(abs, `${content.slice(0, startIndex)}${block}${content.slice(endIndex + end.length)}`, 'utf8');
}
