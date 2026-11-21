/**
 * Read-only observation of a Kami Design workspace.
 *
 * Reads `<hub>/workspace.md` plus only the metadata files it links inside the
 * hub: plan structural revisions and a review descriptor projection. It never
 * writes, executes skills, watches files, or treats recorded text as approval.
 */
import { lstatSync, readFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path';
import {
  APPLICATION_TARGET_FIELDS,
  HANDOFF_COLUMNS,
  isReviewBlockEnd,
  PROTOTYPE_COLUMNS,
  REVIEW_DESCRIPTOR_NAME,
  reviewBlockStart,
  reviewDescriptorLinks,
  WORKSPACE_INDEX_NAME,
  WORKSPACE_SECTIONS,
} from '../../../../shared/design-workspace.js';
import { EXIT } from '../../../../shared/exit-codes.js';
import { parseWebsitePlan, websitePlanMetadata } from '../../../../shared/website-plan.js';
import { WorkspaceExplorerError } from './errors.js';

export type ArtifactKind =
  | 'index'
  | 'plan'
  | 'prototype-source'
  | 'prototype-record'
  | 'prototype-output'
  | 'client-exports'
  | 'review-workspace'
  | 'review-output'
  | 'review-snapshot'
  | 'handoff'
  | 'application-path'
  | 'archive';

export type ArtifactOwner =
  | 'kami-design-guide'
  | 'kami-design-site-plan'
  | 'kami-design-prototype'
  | 'kami-design-tokens'
  | 'kami-design-token-setup'
  | 'unassigned';

export type ArtifactExistence = 'present' | 'missing' | 'unreadable' | 'external' | 'unresolved';

export type RelationKind =
  | 'indexed-by'
  | 'record-for'
  | 'bound-plan'
  | 'associated-plan'
  | 'derived-output'
  | 'review-of'
  | 'handoff';

export interface SourceRef {
  path: string;
  line: number;
  field: string;
}

export interface RecordedField {
  name: string;
  value: string;
  source: SourceRef;
}

export interface ObservationWarning {
  path: string;
  line: number | null;
  message: string;
}

export interface WorkspaceArtifact {
  id: string;
  kind: ArtifactKind;
  owner: ArtifactOwner;
  label: string;
  recordedPath: string;
  resolvedPath: string | null;
  existence: ArtifactExistence;
  recordedStatus: string | null;
  recordedFields: RecordedField[];
  source: SourceRef;
  planRevision: string | null;
}

export interface WorkspaceRelation {
  from: string;
  to: string;
  kind: RelationKind;
  source: SourceRef;
}

export interface WorkspaceObservation {
  workspacePath: string;
  observedAt: string;
  artifacts: WorkspaceArtifact[];
  relations: WorkspaceRelation[];
  applicationFields: RecordedField[];
  warnings: ObservationWarning[];
}

const MAX_TEXT_BYTES = 1024 * 1024;
const RECORD_FIELD_NAMES = new Set([
  'bound plan',
  'baseline',
  'scope',
  'prototype',
  'structural plan',
  'status',
  'structural approval',
  'style acceptance',
  'application adoption',
  'export path',
]);
// Role → owning skill is guide presentation, so it stays here; the shared
// format supplies the labels and roles.
const APPLICATION_ROLE_OWNERS: Record<string, ArtifactOwner> = {
  'token-root': 'kami-design-tokens',
  'derived-outputs': 'kami-design-tokens',
  'token-engine': 'kami-design-token-setup',
  'bootstrap-recipe': 'kami-design-token-setup',
  'styles-root': 'kami-design-token-setup',
};
// 'Bootstrap recipe (optional)' normalizes to a key no index ever produced;
// the observed 'bootstrap recipe' spelling stays with the legacy entries.
const APPLICATION_ROLES: Record<string, { role: string; owner: ArtifactOwner }> = {
  ...Object.fromEntries(
    APPLICATION_TARGET_FIELDS.filter(
      (field) => field.role in APPLICATION_ROLE_OWNERS && field.role !== 'bootstrap-recipe',
    ).map((field) => [
      normalizeHeader(field.label),
      { role: field.role, owner: APPLICATION_ROLE_OWNERS[field.role] as ArtifactOwner },
    ]),
  ),
  'managed token tree': { role: 'token-root', owner: 'kami-design-tokens' },
  'production outputs': { role: 'derived-outputs', owner: 'kami-design-tokens' },
  'compiler of record': { role: 'token-engine', owner: 'kami-design-token-setup' },
  'bootstrap recipe': { role: 'bootstrap-recipe', owner: 'kami-design-token-setup' },
  'recorded token contract': { role: 'token-contract', owner: 'kami-design-tokens' },
};

interface TableRow {
  cells: string[];
  line: number;
}

interface ParsedIndex {
  workspacePath: string;
  shape: 'current' | 'legacy' | 'mixed' | 'unknown';
  application: { name: string; value: string; line: number }[];
  primaryPlan: { value: string; line: number } | null;
  additionalBriefs: { value: string; line: number } | null;
  planTable: { plan: string; scope: string; status: string; line: number }[];
  prototypes: {
    name: string;
    source: string;
    record: string;
    boundPlan: string;
    status: string;
    line: number;
  }[];
  handoffs: { path: string; from: string; to: string; outcome: string; line: number }[];
  reviewBlocks: { name: string; links: { label: string; target: string; line: number }[] }[];
  archive: string | null;
  warnings: ObservationWarning[];
}

function fail(code: typeof EXIT.USAGE | typeof EXIT.REFUSAL | typeof EXIT.VALIDATION, message: string): never {
  throw new WorkspaceExplorerError(code, message);
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  for (let index = 0; index < trimmed.length; index++) {
    const char = trimmed[index];
    if (char === '\\' && trimmed[index + 1] === '|') {
      current += '|';
      index++;
      continue;
    }
    if (char === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

function isSeparatorRow(line: string): boolean {
  const cells = splitRow(line);
  // Existing indexes use short separators (`--`); accept any dash run.
  return cells.length > 0 && cells.every((cell) => /^:?-+:?$/.test(cell));
}

function normalizeHeader(value: string): string {
  return value.replace(/`/g, '').trim().toLowerCase();
}

function columnIndex(headers: string[], ...names: string[]): number {
  for (const name of names) {
    const index = headers.indexOf(name);
    if (index !== -1) return index;
  }
  return -1;
}

function cellAt(row: TableRow, index: number): string {
  return index === -1 ? '' : (row.cells[index] ?? '');
}

function stripInlineMarkup(value: string): string {
  return value.replace(/`/g, '').trim();
}

function collectLinks(line: string, lineNumber: number): { label: string; target: string; line: number }[] {
  const links: { label: string; target: string; line: number }[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  for (const match of line.matchAll(pattern)) {
    const text = match[1];
    const target = match[2];
    if (text === undefined || target === undefined) continue;
    // The index labels each line ("Plan:", "Review:", "Snapshot <hash>:"); the
    // markdown link text is the path itself, so classify by the line prefix.
    const prefix = line.slice(0, match.index).replace(/^\s*[-*]\s*/, '').replace(/:\s*$/, '').trim();
    links.push({ label: prefix === '' ? text : prefix, target, line: lineNumber });
  }
  return links;
}

function parseIndex(workspacePath: string, text: string): ParsedIndex {
  const parsed: ParsedIndex = {
    workspacePath,
    shape: 'unknown',
    application: [],
    primaryPlan: null,
    additionalBriefs: null,
    planTable: [],
    prototypes: [],
    handoffs: [],
    reviewBlocks: [],
    archive: null,
    warnings: [],
  };
  const lines = text.split(/\r?\n/);
  let section = '';
  let fence = false;
  let block: { name: string; links: { label: string; target: string; line: number }[] } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] ?? '';
    const lineNumber = i + 1;
    if (/^\s*(```|~~~)/.test(raw)) {
      fence = !fence;
      continue;
    }
    if (fence) continue;

    const markerStart = reviewBlockStart(raw);
    if (markerStart !== undefined) {
      block = { name: markerStart, links: [] };
      parsed.reviewBlocks.push(block);
      continue;
    }
    if (isReviewBlockEnd(raw)) {
      block = null;
      continue;
    }
    if (block !== null) {
      block.links.push(...collectLinks(raw, lineNumber));
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(raw);
    if (heading !== null) {
      section = (heading[2] ?? '').trim().toLowerCase();
      continue;
    }

    if (section === normalizeHeader(WORKSPACE_SECTIONS.applicationTarget)) {
      const bullet = /^\s*[-*]\s+(.+)$/.exec(raw);
      const entry = bullet?.[1];
      if (entry !== undefined && (entry.includes(':') || entry.includes('\u2014'))) {
        const separator = entry.includes(':') ? entry.indexOf(':') : entry.indexOf('\u2014');
        const name = entry.slice(0, separator).replace(/\*\*/g, '').trim();
        const value = entry.slice(separator + 1).trim();
        parsed.application.push({ name, value, line: lineNumber });
      }
      continue;
    }

    if (section === normalizeHeader(WORKSPACE_SECTIONS.structuralPlan)) {
      const bullet = /^\s*[-*]\s+(.+)$/.exec(raw);
      const entry = bullet?.[1];
      if (entry !== undefined && entry.includes(':')) {
        const separator = entry.indexOf(':');
        const name = entry.slice(0, separator).replace(/\*\*/g, '').trim().toLowerCase();
        const value = entry.slice(separator + 1).trim();
        if (name === 'primary plan') parsed.primaryPlan = { value, line: lineNumber };
        if (name === 'additional briefs') parsed.additionalBriefs = { value, line: lineNumber };
      }
      continue;
    }

    if (section === normalizeHeader(WORKSPACE_SECTIONS.archive) && parsed.archive === null) {
      const code = /`([^`]+)`/.exec(raw);
      if (code?.[1] !== undefined) parsed.archive = code[1];
      continue;
    }

    if (raw.includes('|') && isSeparatorRow(lines[i + 1] ?? '')) {
      const headers = splitRow(raw).map(normalizeHeader);
      const rows: TableRow[] = [];
      let cursor = i + 2;
      while (cursor < lines.length && (lines[cursor] ?? '').includes('|')) {
        rows.push({ cells: splitRow(lines[cursor] ?? ''), line: cursor + 1 });
        cursor++;
      }
      if (section === 'structural plans') {
        const plan = columnIndex(headers, 'plan');
        const scope = columnIndex(headers, 'scope');
        const status = columnIndex(headers, 'status');
        if (plan === -1) {
          parsed.warnings.push({
            path: WORKSPACE_INDEX_NAME,
            line: lineNumber,
            message: 'Structural plans table has no Plan column; its rows are ignored.',
          });
        }
        for (const row of rows) {
          parsed.planTable.push({
            plan: stripInlineMarkup(cellAt(row, plan)),
            scope: cellAt(row, scope).trim(),
            status: stripInlineMarkup(cellAt(row, status)),
            line: row.line,
          });
        }
      } else if (section === normalizeHeader(WORKSPACE_SECTIONS.prototypes)) {
        const name = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[0]));
        const source = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[1]));
        const record = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[2]));
        const bound = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[3]));
        const status = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[4]));
        if (source === -1) {
          parsed.warnings.push({
            path: WORKSPACE_INDEX_NAME,
            line: lineNumber,
            message: 'Prototypes table has no Source column; its rows are ignored.',
          });
        }
        for (const row of rows) {
          parsed.prototypes.push({
            name: stripInlineMarkup(cellAt(row, name)),
            source: stripInlineMarkup(cellAt(row, source)),
            record: stripInlineMarkup(cellAt(row, record)),
            boundPlan: stripInlineMarkup(cellAt(row, bound)),
            status: stripInlineMarkup(cellAt(row, status)),
            line: row.line,
          });
        }
      } else if (section === normalizeHeader(WORKSPACE_SECTIONS.handoffs)) {
        const path = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[0]), 'path');
        const from = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[1]));
        const to = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[2]));
        const outcome = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[3]));
        for (const row of rows) {
          parsed.handoffs.push({
            path: stripInlineMarkup(cellAt(row, path)),
            from: stripInlineMarkup(cellAt(row, from)),
            to: stripInlineMarkup(cellAt(row, to)),
            outcome: stripInlineMarkup(cellAt(row, outcome)),
            line: row.line,
          });
        }
      }
      i = cursor - 1;
    }
  }

  parsed.shape =
    parsed.planTable.length > 0 && parsed.primaryPlan !== null
      ? 'mixed'
      : parsed.planTable.length > 0
        ? 'legacy'
        : parsed.primaryPlan !== null
          ? 'current'
          : 'unknown';
  return parsed;
}

interface Target {
  path: string | null;
  convention: string;
  scope: 'hub' | 'outside-hub' | 'outside-project' | 'none';
  reason: string | null;
}

function isPlaceholder(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed === '') return 'empty';
  if (/^(none|n\/a|not configured|not set|\u2014|-)$/i.test(trimmed)) return 'not configured';
  if (/^(&lt;|<)[^>]*(&gt;|>)$/.test(trimmed) || /&lt;|&gt;/.test(trimmed)) return 'placeholder';
  if (/[*]/.test(trimmed)) return 'wildcard';
  if (trimmed.startsWith('~')) return 'home-relative path is unsupported';
  return null;
}

function hasUriScheme(value: string): boolean {
  if (/^[A-Za-z]:[\\/]/.test(value)) return false;
  return /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value);
}

function scopeOf(target: string, hub: string, projectRoot: string): 'hub' | 'outside-hub' | 'outside-project' {
  const normalized = target.toLowerCase();
  const hubPrefix = `${hub.toLowerCase()}${sep}`;
  if (normalized === hub.toLowerCase() || normalized.startsWith(hubPrefix)) return 'hub';
  const projectPrefix = `${projectRoot.toLowerCase()}${sep}`;
  if (normalized === projectRoot.toLowerCase() || normalized.startsWith(projectPrefix)) return 'outside-hub';
  return 'outside-project';
}

function resolveTarget(
  raw: string,
  baseDir: string,
  hub: string,
  projectRoot: string,
  mode: 'index' | 'record',
): Target {
  const placeholder = isPlaceholder(raw);
  if (placeholder !== null) return { path: null, convention: 'none', scope: 'none', reason: placeholder };
  const value = stripInlineMarkup(raw);
  if (hasUriScheme(value)) {
    return { path: null, convention: 'uri', scope: 'none', reason: 'not a filesystem path' };
  }
  let target: string;
  let convention: string;
  if (isAbsolute(value)) {
    target = resolve(value);
    convention = 'absolute';
  } else if (value.startsWith(`${basename(hub)}/`) || value.startsWith(`${basename(hub)}\\`)) {
    target = resolve(projectRoot, value);
    convention = 'project-root-relative';
  } else if (mode === 'record') {
    target = resolve(baseDir, value);
    convention = 'record-relative';
  } else {
    target = resolve(hub, value);
    convention = 'hub-relative';
  }
  return { path: target, convention, scope: scopeOf(target, hub, projectRoot), reason: null };
}

function lstatKind(path: string): { existence: ArtifactExistence; directory: boolean } {
  let stats;
  try {
    stats = lstatSync(path);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return { existence: code === 'ENOENT' ? 'missing' : 'unreadable', directory: false };
  }
  if (stats.isSymbolicLink()) return { existence: 'unreadable', directory: false };
  return { existence: 'present', directory: stats.isDirectory() };
}

function readHubText(path: string, hub: string): string | null {
  let stats;
  try {
    stats = lstatSync(path);
  } catch {
    return null;
  }
  if (stats.isSymbolicLink() || !stats.isFile()) return null;
  if (stats.size > MAX_TEXT_BYTES) return null;
  const scope = scopeOf(path, hub, dirname(hub));
  if (scope !== 'hub') return null;
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

function relativeToHub(path: string, hub: string): string {
  return path.startsWith(`${hub}${sep}`) ? path.slice(hub.length + 1).split(sep).join('/') : path;
}

function artifactId(kind: ArtifactKind, key: string): string {
  const slug = key
    .replace(/\\/g, '/')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${kind}:${slug === '' ? 'root' : slug}`;
}

function recordFields(filePath: string, hub: string): RecordedField[] {
  const text = readHubText(filePath, hub);
  if (text === null) return [];
  const fields: RecordedField[] = [];
  const lines = text.split(/\r?\n/);
  let fence = false;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index] ?? '';
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      continue;
    }
    if (fence) continue;
    const match = /^\s*[-*]\s*(?:\*\*)?([A-Za-z][A-Za-z ]*?)(?:\*\*)?:\s*(.+?)\s*$/.exec(line);
    if (match === null) continue;
    const name = (match[1] ?? '').trim();
    const value = (match[2] ?? '').trim();
    if (!RECORD_FIELD_NAMES.has(name.toLowerCase())) continue;
    fields.push({
      name,
      value,
      source: { path: relativeToHub(filePath, hub), line: index + 1, field: name },
    });
  }
  return fields;
}

function planRevisionFor(
  filePath: string,
  hub: string,
  warnings: ObservationWarning[],
): string | null {
  const text = readHubText(filePath, hub);
  if (text === null) return null;
  try {
    return websitePlanMetadata(parseWebsitePlan(text, relativeToHub(filePath, hub))).planRevision;
  } catch (error) {
    warnings.push({
      path: relativeToHub(filePath, hub),
      line: null,
      message: `Plan revision unavailable (${error instanceof Error ? error.message : String(error)})`,
    });
    return null;
  }
}

interface ReviewProjection {
  planPath: string;
  workspacePath: string;
}

function readReviewProjection(
  reviewDir: string,
  hub: string,
  warnings: ObservationWarning[],
): ReviewProjection | null {
  const descriptorPath = join(reviewDir, REVIEW_DESCRIPTOR_NAME);
  const text = readHubText(descriptorPath, hub);
  if (text === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    warnings.push({
      path: relativeToHub(descriptorPath, hub),
      line: null,
      message: 'Review descriptor is not valid JSON; its links are not observed.',
    });
    return null;
  }
  const links = reviewDescriptorLinks(parsed);
  if (links === undefined) {
    warnings.push({
      path: relativeToHub(descriptorPath, hub),
      line: null,
      message: 'Review descriptor is not a sitemap review workspace; its links are not observed.',
    });
    return null;
  }
  return { planPath: links.planPath, workspacePath: links.workspacePath };
}

export function readWorkspaceObservation(workspacePath: string): WorkspaceObservation {
  const hub = resolve(workspacePath);
  let hubStats;
  try {
    hubStats = lstatSync(hub);
  } catch (error) {
    fail(EXIT.VALIDATION, `workspace hub is unreadable: ${hub} (${String(error)})`);
  }
  if (hubStats.isSymbolicLink() || !hubStats.isDirectory()) {
    fail(EXIT.REFUSAL, `workspace hub must be a real directory, not a symlink or file: ${hub}`);
  }
  const projectRoot = dirname(hub);
  const indexAbs = join(hub, WORKSPACE_INDEX_NAME);
  let indexStats;
  try {
    indexStats = lstatSync(indexAbs);
  } catch {
    fail(EXIT.VALIDATION, `workspace index is missing: ${indexAbs}`);
  }
  if (indexStats.isSymbolicLink()) {
    fail(EXIT.REFUSAL, `workspace index must not be a symlink: ${indexAbs}`);
  }
  if (!indexStats.isFile()) fail(EXIT.VALIDATION, `workspace index is not a file: ${indexAbs}`);
  if (indexStats.size > MAX_TEXT_BYTES) {
    fail(EXIT.VALIDATION, `workspace index exceeds ${MAX_TEXT_BYTES} bytes: ${indexAbs}`);
  }
  let indexText: string;
  try {
    indexText = readFileSync(indexAbs, 'utf8');
  } catch (error) {
    fail(EXIT.VALIDATION, `workspace index is unreadable: ${indexAbs} (${String(error)})`);
  }

  const parsed = parseIndex(WORKSPACE_INDEX_NAME, indexText);
  const warnings: ObservationWarning[] = [...parsed.warnings];
  const artifacts: WorkspaceArtifact[] = [];
  const relations: WorkspaceRelation[] = [];
  const seen = new Set<string>();

  const addArtifact = (artifact: WorkspaceArtifact): boolean => {
    if (seen.has(artifact.id)) return false;
    seen.add(artifact.id);
    artifacts.push(artifact);
    return true;
  };

  const observe = (target: Target): { existence: ArtifactExistence; directory: boolean } => {
    if (target.path === null) return { existence: 'unresolved', directory: false };
    if (target.scope === 'outside-hub' || target.scope === 'outside-project') {
      return { existence: 'external', directory: false };
    }
    return lstatKind(target.path);
  };

  const indexArtifact: WorkspaceArtifact = {
    id: artifactId('index', WORKSPACE_INDEX_NAME),
    kind: 'index',
    owner: 'unassigned',
    label: 'Workspace index',
    recordedPath: WORKSPACE_INDEX_NAME,
    resolvedPath: indexAbs,
    existence: 'present',
    recordedStatus: null,
    recordedFields: [],
    source: { path: WORKSPACE_INDEX_NAME, line: 1, field: 'title' },
    planRevision: null,
  };
  addArtifact(indexArtifact);

  const indexRelation = (to: WorkspaceArtifact, source: SourceRef, kind: RelationKind = 'indexed-by'): void => {
    relations.push({ from: indexArtifact.id, to: to.id, kind, source });
  };

  const addPathArtifact = (input: {
    kind: ArtifactKind;
    owner: ArtifactOwner;
    label: string;
    raw: string;
    baseDir: string;
    mode: 'index' | 'record';
    source: SourceRef;
    recordedStatus?: string | null;
    recordedFields?: RecordedField[];
    planRevision?: string | null;
  }): WorkspaceArtifact | null => {
    const target = resolveTarget(input.raw, input.baseDir, hub, projectRoot, input.mode);
    if (target.path === null) return null;
    const state = observe(target);
    if (state.existence === 'unreadable') {
      warnings.push({
        path: input.source.path,
        line: input.source.line,
        message: `Linked path is not readable as a regular file or directory: ${input.raw}`,
      });
    }
    const artifact: WorkspaceArtifact = {
      id: artifactId(input.kind, target.path),
      kind: input.kind,
      owner: input.owner,
      label: input.label,
      recordedPath: input.raw,
      resolvedPath: target.path,
      existence: state.existence,
      recordedStatus: input.recordedStatus ?? null,
      recordedFields: input.recordedFields ?? [],
      source: input.source,
      planRevision: input.planRevision ?? null,
    };
    if (!addArtifact(artifact)) return null;
    indexRelation(artifact, input.source);
    return artifact;
  };

  const applicationFields: RecordedField[] = [];
  for (const entry of parsed.application) {
    const source: SourceRef = { path: WORKSPACE_INDEX_NAME, line: entry.line, field: entry.name };
    const field: RecordedField = { name: entry.name, value: entry.value, source };
    applicationFields.push(field);
    const mapping = APPLICATION_ROLES[entry.name.toLowerCase()];
    if (mapping === undefined) continue;
    const raw = entry.value;
    // A recorded "path (architecture note)" resolves the leading path token only.
    const text = stripInlineMarkup(raw);
    const note = text.indexOf(' (');
    const target = resolveTarget(note === -1 ? text : text.slice(0, note), hub, hub, projectRoot, 'index');
    if (target.path === null) continue;
    const state = target.scope === 'hub' ? lstatKind(target.path) : { existence: 'external' as const, directory: false };
    addArtifact({
      id: artifactId('application-path', `${mapping.role}:${target.path}`),
      kind: 'application-path',
      owner: mapping.owner,
      label: `${mapping.role} · ${entry.name}`,
      recordedPath: raw,
      resolvedPath: target.path,
      existence: state.existence,
      recordedStatus: null,
      recordedFields: [field],
      source,
      planRevision: null,
    });
  }

  const planArtifacts: { artifact: WorkspaceArtifact; scope: string }[] = [];

  const addPlan = (
    raw: string,
    line: number,
    scopeText: string,
    status: string,
    field: string,
  ): void => {
    const source: SourceRef = { path: WORKSPACE_INDEX_NAME, line, field };
    const target = resolveTarget(raw, hub, hub, projectRoot, 'index');
    if (target.path === null) return;
    const state = observe(target);
    const revision = target.scope === 'hub' ? planRevisionFor(target.path, hub, warnings) : null;
    const fields = target.scope === 'hub' ? recordFields(target.path, hub) : [];
    if (scopeText !== '') {
      fields.push({
        name: 'Scope',
        value: stripInlineMarkup(scopeText),
        source: { path: WORKSPACE_INDEX_NAME, line, field: 'Scope' },
      });
    }
    const artifact: WorkspaceArtifact = {
      id: artifactId('plan', target.path),
      kind: 'plan',
      owner: 'kami-design-site-plan',
      label: raw.split('/').pop()?.replace(/\.md$/, '') ?? 'plan',
      recordedPath: raw,
      resolvedPath: target.path,
      existence: state.existence,
      recordedStatus: status === '' ? null : status,
      recordedFields: fields,
      source,
      planRevision: revision,
    };
    if (!addArtifact(artifact)) return;
    indexRelation(artifact, source);
    planArtifacts.push({ artifact, scope: scopeText });
  };

  if (parsed.primaryPlan !== null) {
    addPlan(parsed.primaryPlan.value, parsed.primaryPlan.line, '', '', 'Primary plan');
  }
  if (parsed.additionalBriefs !== null) {
    for (const value of parsed.additionalBriefs.value.split(',').map((item) => item.trim())) {
      if (value === '') continue;
      addPlan(value, parsed.additionalBriefs.line, '', '', 'Additional briefs');
    }
  }
  for (const row of parsed.planTable) {
    if (row.plan === '') continue;
    addPlan(row.plan, row.line, row.scope, row.status, 'Plan');
  }

  const prototypeSources: WorkspaceArtifact[] = [];

  for (const row of parsed.prototypes) {
    if (row.source === '') continue;
    const sourceRef: SourceRef = { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'Source' };
    const sourceTarget = resolveTarget(row.source, hub, hub, projectRoot, 'index');
    if (sourceTarget.path === null) continue;
    const sourceState = observe(sourceTarget);
    const sourceArtifact: WorkspaceArtifact = {
      id: artifactId('prototype-source', sourceTarget.path),
      kind: 'prototype-source',
      owner: 'kami-design-prototype',
      label: row.name === '' ? row.source : row.name,
      recordedPath: row.source,
      resolvedPath: sourceTarget.path,
      existence: sourceState.existence,
      recordedStatus: row.status === '' ? null : row.status,
      recordedFields: [],
      source: sourceRef,
      planRevision: null,
    };
    if (addArtifact(sourceArtifact)) {
      indexRelation(sourceArtifact, sourceRef);
      prototypeSources.push(sourceArtifact);
    }

    if (row.record !== '') {
      const recordArtifact = addPathArtifact({
        kind: 'prototype-record',
        owner: 'kami-design-prototype',
        label: `${sourceArtifact.label} record`,
        raw: row.record,
        baseDir: hub,
        mode: 'index',
        source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'Record' },
        recordedFields: [],
      });
      if (recordArtifact !== null && recordArtifact.resolvedPath !== null) {
        const fields = recordFields(recordArtifact.resolvedPath, hub);
        recordArtifact.recordedFields = fields;
        // An explicit Bound plan inside the record is an attributed binding of its own.
        const recordBound = fields.find((field) => field.name.toLowerCase() === 'bound plan');
        if (recordBound !== undefined) {
          const boundTarget = resolveTarget(recordBound.value, dirname(recordArtifact.resolvedPath), hub, projectRoot, 'record');
          if (boundTarget.path !== null) {
            const boundArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === boundTarget.path);
            if (boundArtifact !== undefined) {
              relations.push({
                from: boundArtifact.artifact.id,
                to: sourceArtifact.id,
                kind: 'bound-plan',
                source: recordBound.source,
              });
            } else {
              warnings.push({
                path: recordBound.source.path,
                line: recordBound.source.line,
                message: 'Recorded Bound plan is not the indexed plan for this workspace; binding not shown.',
              });
            }
          }
        }
        relations.push({
          from: recordArtifact.id,
          to: sourceArtifact.id,
          kind: 'record-for',
          source: recordArtifact.source,
        });
      }
    }

    if (row.boundPlan !== '') {
      const boundTarget = resolveTarget(row.boundPlan, hub, hub, projectRoot, 'index');
      if (boundTarget.path !== null) {
        const boundArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === boundTarget.path);
        if (boundArtifact !== undefined) {
          relations.push({
            from: boundArtifact.artifact.id,
            to: sourceArtifact.id,
            kind: 'bound-plan',
            source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'Bound plan' },
          });
        } else {
          warnings.push({
            path: WORKSPACE_INDEX_NAME,
            line: row.line,
            message: `Bound plan is not an indexed plan: ${row.boundPlan}`,
          });
        }
      }
    }

    if (sourceTarget.path !== null && basename(sourceTarget.path) === 'src') {
      const prototypeRoot = dirname(sourceTarget.path);
      for (const [kind, suffix, label] of [
        ['prototype-output', 'public', 'Generated local output'],
        ['client-exports', 'exports', 'Client exports'],
      ] as const) {
        const candidate = join(prototypeRoot, suffix);
        const state = lstatKind(candidate);
        if (state.existence !== 'present' || !state.directory) continue;
        const derived: WorkspaceArtifact = {
          id: artifactId(kind, candidate),
          kind,
          owner: 'kami-design-prototype',
          label: `${sourceArtifact.label} · ${label}`,
          recordedPath: `${row.source.replace(/\/$/, '')}/${suffix}`,
          resolvedPath: candidate,
          existence: 'present',
          recordedStatus: null,
          recordedFields: [],
          source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'Source' },
          planRevision: null,
        };
        if (addArtifact(derived)) {
          indexRelation(derived, derived.source);
          relations.push({
            from: derived.id,
            to: sourceArtifact.id,
            kind: 'derived-output',
            source: derived.source,
          });
        }
      }
    }
  }

  // Legacy plan scope may name a prototype directory; that is association, not a binding.
  for (const entry of planArtifacts) {
    if (entry.scope === '') continue;
    for (const token of entry.scope.match(/`([^`]+)`/g) ?? []) {
      const raw = token.replace(/`/g, '');
      const target = resolveTarget(raw, hub, hub, projectRoot, 'index');
      if (target.path === null) continue;
      const source = prototypeSources.find((prototypeSource) => {
        if (prototypeSource.resolvedPath === null) return false;
        return (
          prototypeSource.resolvedPath === target.path ||
          dirname(prototypeSource.resolvedPath) === target.path
        );
      });
      if (source === undefined) continue;
      relations.push({
        from: entry.artifact.id,
        to: source.id,
        kind: 'associated-plan',
        source: entry.artifact.source,
      });
    }
  }

  for (const row of parsed.handoffs) {
    if (row.path === '') continue;
    addPathArtifact({
      kind: 'handoff',
      owner: 'unassigned',
      label: row.to === '' ? 'Design handoff' : `Handoff → ${row.to}`,
      raw: row.path,
      baseDir: hub,
      mode: 'index',
      source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'Handoff' },
      recordedStatus: row.outcome === '' ? null : row.outcome,
      recordedFields: [
        { name: 'From', value: row.from, source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'From' } },
        { name: 'To', value: row.to, source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'To' } },
        {
          name: 'Outcome',
          value: row.outcome,
          source: { path: WORKSPACE_INDEX_NAME, line: row.line, field: 'Outcome' },
        },
      ],
    });
  }

  for (const block of parsed.reviewBlocks) {
    const planLink = block.links.find((link) => /^plan$/i.test(link.label));
    const reviewLink = block.links.find((link) => /^review$/i.test(link.label));
    const publicLink = block.links.find((link) => /^public/i.test(link.label));
    const snapshotLinks = block.links.filter((link) => /^snapshot/i.test(link.label));

    for (const link of block.links) {
      const raw = link.target;
      const target = resolveTarget(raw, hub, hub, projectRoot, 'index');
      if (target.path === null) continue;

      let kind: ArtifactKind = 'review-workspace';
      let label = `Review · ${block.name}`;
      if (link === planLink) {
        kind = 'plan';
        label = `Review plan · ${block.name}`;
      } else if (link === publicLink) {
        kind = 'review-output';
        label = `Review output · ${block.name}`;
      } else if (snapshotLinks.includes(link)) {
        kind = 'review-snapshot';
        label = `Review snapshot · ${block.name}`;
      }
      const state = target.scope === 'hub' ? lstatKind(target.path) : { existence: 'external' as const, directory: false };
      const artifact: WorkspaceArtifact = {
        id: artifactId(kind, target.path),
        kind,
        owner: 'kami-design-site-plan',
        label,
        recordedPath: raw,
        resolvedPath: target.path,
        existence: state.existence,
        recordedStatus: null,
        recordedFields: [],
        source: { path: WORKSPACE_INDEX_NAME, line: link.line, field: `sitemap-review:${block.name}` },
        planRevision: null,
      };
      if (!addArtifact(artifact)) continue;
      indexRelation(artifact, artifact.source);
      if (kind === 'review-workspace' && planLink !== undefined) {
        const planTarget = resolveTarget(planLink.target, hub, hub, projectRoot, 'index');
        if (planTarget.path !== null) {
          const planArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === planTarget.path);
          if (planArtifact !== undefined) {
            relations.push({
              from: artifact.id,
              to: planArtifact.artifact.id,
              kind: 'review-of',
              source: artifact.source,
            });
          }
        }
      }
    }

    if (reviewLink !== undefined) {
      const reviewTarget = resolveTarget(reviewLink.target, hub, hub, projectRoot, 'index');
      if (reviewTarget.path !== null && reviewTarget.scope === 'hub') {
        const projection = readReviewProjection(reviewTarget.path, hub, warnings);
        if (projection !== null) {
          const reviewArtifact = artifacts.find(
            (artifact) => artifact.kind === 'review-workspace' && artifact.resolvedPath === reviewTarget.path,
          );
          if (reviewArtifact !== undefined) {
            reviewArtifact.recordedFields = [
              {
                name: 'review.json planPath',
                value: projection.planPath,
                source: { path: relativeToHub(join(reviewTarget.path, REVIEW_DESCRIPTOR_NAME), hub), line: 1, field: 'planPath' },
              },
              {
                name: 'review.json workspacePath',
                value: projection.workspacePath,
                source: {
                  path: relativeToHub(join(reviewTarget.path, REVIEW_DESCRIPTOR_NAME), hub),
                  line: 1,
                  field: 'workspacePath',
                },
              },
            ];
            const descriptorPlan = resolve(reviewTarget.path, projection.planPath);
            const planArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === descriptorPlan);
            if (planArtifact !== undefined) {
              relations.push({
                from: reviewArtifact.id,
                to: planArtifact.artifact.id,
                kind: 'review-of',
                source: reviewArtifact.recordedFields[0]?.source ?? reviewArtifact.source,
              });
            } else {
              warnings.push({
                path: relativeToHub(join(reviewTarget.path, REVIEW_DESCRIPTOR_NAME), hub),
                line: null,
                message: 'Review descriptor names a plan that is not indexed here.',
              });
            }
          }
        }
      }
    }
  }

  if (parsed.archive !== null) {
    addPathArtifact({
      kind: 'archive',
      owner: 'unassigned',
      label: 'Inactive history',
      raw: parsed.archive,
      baseDir: hub,
      mode: 'index',
      source: { path: WORKSPACE_INDEX_NAME, line: 1, field: 'Archive' },
    });
  }

  const uniqueRelations: WorkspaceRelation[] = [];
  const relationKeys = new Set<string>();
  for (const relation of relations) {
    const key = `${relation.from}>${relation.to}:${relation.kind}`;
    if (relationKeys.has(key)) continue;
    relationKeys.add(key);
    uniqueRelations.push(relation);
  }

  return {
    workspacePath: hub,
    observedAt: new Date().toISOString(),
    artifacts,
    relations: uniqueRelations,
    applicationFields,
    warnings,
  };
}
