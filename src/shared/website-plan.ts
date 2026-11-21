/**
 * Website plan: the single source of structural facts for a multi-page prototype.
 *
 * The reviewed Markdown document keeps its narrative and exactly one fenced
 * `json` block. This module extracts and validates that block at build time so
 * the browser never parses prose or re-declares page structure by hand.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { KEBAB_CASE } from './naming.js';

export type WebsiteEvidence = 'observed' | 'estimated' | 'proposed' | 'unknown';

export interface WebsitePlanPage {
  id: string;
  label: string;
  type: string;
  parentId?: string;
  required: boolean;
  reason: string;
  external?: string;
  evidence?: WebsiteEvidence;
  content?: string;
  params?: Record<string, string>;
}

export interface WebsitePlanFlow {
  id: string;
  label: string;
  pageIds: string[];
  success: string;
  goal?: string;
  requiredStates?: string[];
  boundary?: string;
}

export interface WebsitePlan {
  kind: 'website-plan';
  schemaVersion: 1;
  title: string;
  entry: string;
  pages: WebsitePlanPage[];
  flows: WebsitePlanFlow[];
  trialPageIds: string[];
}

export interface WebsitePlanMetadata extends WebsitePlan {
  planRevision: string;
}

/** The four evidence labels a plan page may carry, in documented order. */
export const WEBSITE_EVIDENCE_LABELS = ['observed', 'estimated', 'proposed', 'unknown'] as const;
const EVIDENCE: Record<string, true> = Object.fromEntries(
  WEBSITE_EVIDENCE_LABELS.map((label) => [label, true]),
);
const PAGE_KEYS: Record<string, true> = {
  id: true,
  label: true,
  type: true,
  parentId: true,
  required: true,
  reason: true,
  external: true,
  evidence: true,
  content: true,
  params: true,
};
const FLOW_KEYS: Record<string, true> = {
  id: true,
  label: true,
  pageIds: true,
  success: true,
  goal: true,
  requiredStates: true,
  boundary: true,
};
const ROOT_KEYS: Record<string, true> = {
  kind: true,
  schemaVersion: true,
  title: true,
  entry: true,
  pages: true,
  flows: true,
  trialPageIds: true,
};

class WebsitePlanError extends Error {
  constructor(source: string, reason: string) {
    super(`Invalid website plan: ${source}: ${reason}`);
    this.name = 'WebsitePlanError';
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function expectKeys(
  value: Record<string, unknown>,
  allowed: Record<string, true>,
  where: string,
  fail: (reason: string) => never,
): void {
  for (const key of Object.keys(value)) {
    if (!allowed[key]) fail(`${where} has unsupported field "${key}"`);
  }
}

/**
 * Extract the single fenced JSON block from a plan document.
 * Any other fenced block (for example `text`) is ignored.
 */
export function extractPlanBlock(
  markdown: string,
  sourceLabel: string,
  fail: (reason: string) => never,
): string {
  const text = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  const blocks: string[] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (current === null) {
      if (/^```json\s*$/i.test(line.trim())) current = [];
      continue;
    }
    if (/^```\s*$/.test(line.trim())) {
      blocks.push(current.join('\n'));
      current = null;
      continue;
    }
    current.push(line);
  }
  if (current !== null) fail(`${sourceLabel} has an unterminated json block`);
  if (blocks.length === 0) fail(`${sourceLabel} has no fenced json block`);
  if (blocks.length > 1)
    fail(`${sourceLabel} has ${blocks.length} fenced json blocks; keep exactly one`);
  return blocks[0] ?? '';
}

function validatePage(
  entry: unknown,
  where: string,
  fail: (reason: string) => never,
): WebsitePlanPage {
  if (!isObject(entry)) fail(`${where} must be an object`);
  expectKeys(entry, PAGE_KEYS, where, fail);
  if (!isText(entry.id)) fail(`${where} requires a non-empty id`);
  if (!KEBAB_CASE.test(entry.id))
    fail(`${where} id "${entry.id}" must be kebab-case (a-z, 0-9, hyphen)`);
  if (!isText(entry.label)) fail(`page "${entry.id}" requires a non-empty label`);
  if (!isText(entry.type)) fail(`page "${entry.id}" requires a non-empty type`);
  if (typeof entry.required !== 'boolean')
    fail(`page "${entry.id}" requires a boolean required flag`);
  if (!isText(entry.reason)) fail(`page "${entry.id}" requires a reason`);
  const page: WebsitePlanPage = {
    id: entry.id,
    label: entry.label,
    type: entry.type,
    required: entry.required,
    reason: entry.reason,
  };
  if (entry.parentId !== undefined) {
    if (!isText(entry.parentId)) fail(`page "${entry.id}" parentId must be a non-empty id`);
    page.parentId = entry.parentId;
  }
  if (entry.external !== undefined) {
    if (!isText(entry.external))
      fail(`page "${entry.id}" external must be non-empty boundary text`);
    if (entry.required !== true)
      fail(`page "${entry.id}" marks an external boundary that is not required`);
    page.external = entry.external;
  }
  if (entry.evidence !== undefined) {
    if (typeof entry.evidence !== 'string' || !EVIDENCE[entry.evidence]) {
      fail(`page "${entry.id}" evidence must be observed, estimated, proposed or unknown`);
    }
    page.evidence = entry.evidence as WebsiteEvidence;
  }
  if (entry.content !== undefined) {
    if (!isText(entry.content)) fail(`page "${entry.id}" content must be non-empty text`);
    page.content = entry.content;
  }
  if (entry.params !== undefined) {
    if (!isObject(entry.params)) fail(`page "${entry.id}" params must be an object of strings`);
    const params: Record<string, string> = {};
    for (const [key, value] of Object.entries(entry.params)) {
      if (typeof value !== 'string') fail(`page "${entry.id}" params.${key} must be a string`);
      params[key] = value;
    }
    page.params = params;
  }
  return page;
}

function validateFlow(
  entry: unknown,
  where: string,
  fail: (reason: string) => never,
): WebsitePlanFlow {
  if (!isObject(entry)) fail(`${where} must be an object`);
  expectKeys(entry, FLOW_KEYS, where, fail);
  if (!isText(entry.id)) fail(`${where} requires a non-empty id`);
  if (!KEBAB_CASE.test(entry.id))
    fail(`${where} id "${entry.id}" must be kebab-case (a-z, 0-9, hyphen)`);
  if (!isText(entry.label)) fail(`flow "${entry.id}" requires a non-empty label`);
  if (!isText(entry.success)) fail(`flow "${entry.id}" requires a success condition`);
  if (!Array.isArray(entry.pageIds) || entry.pageIds.length === 0)
    fail(`flow "${entry.id}" requires at least one page`);
  for (const pageId of entry.pageIds) {
    if (!isText(pageId)) fail(`flow "${entry.id}" pageIds must be non-empty strings`);
  }
  const flow: WebsitePlanFlow = {
    id: entry.id,
    label: entry.label,
    pageIds: entry.pageIds as string[],
    success: entry.success,
  };
  if (entry.goal !== undefined) {
    if (!isText(entry.goal)) fail(`flow "${entry.id}" goal must be non-empty text`);
    flow.goal = entry.goal;
  }
  if (entry.requiredStates !== undefined) {
    if (
      !Array.isArray(entry.requiredStates) ||
      entry.requiredStates.some((state) => !isText(state))
    )
      fail(`flow "${entry.id}" requiredStates must be an array of non-empty strings`);
    flow.requiredStates = entry.requiredStates as string[];
  }
  if (entry.boundary !== undefined) {
    if (!isText(entry.boundary)) fail(`flow "${entry.id}" boundary must be non-empty text`);
    flow.boundary = entry.boundary;
  }
  return flow;
}

function validatePlan(value: unknown, fail: (reason: string) => never): WebsitePlan {
  if (!isObject(value)) fail('the fenced block must contain a JSON object');
  expectKeys(value, ROOT_KEYS, 'the plan', fail);
  if (value.kind !== 'website-plan') fail('kind must be "website-plan"');
  if (value.schemaVersion !== 1)
    fail(`schemaVersion must be 1, got ${JSON.stringify(value.schemaVersion)}`);
  if (!isText(value.title)) fail('title must be a non-empty string');
  if (!Array.isArray(value.pages) || value.pages.length === 0)
    fail('pages must be a non-empty array');
  const pages = value.pages.map((page, index) => validatePage(page, `pages[${index}]`, fail));
  const byId = new Map<string, WebsitePlanPage>();
  for (const page of pages) {
    if (byId.has(page.id)) fail(`duplicate page id "${page.id}"`);
    byId.set(page.id, page);
  }
  for (const page of pages) {
    if (page.parentId === undefined) continue;
    if (!byId.has(page.parentId)) fail(`page "${page.id}" names unknown parent "${page.parentId}"`);
    if (page.parentId === page.id) fail(`page "${page.id}" cannot be its own parent`);
  }
  for (const page of pages) {
    const seen = new Set<string>();
    let cursor: WebsitePlanPage | undefined = page;
    while (cursor && cursor.parentId !== undefined) {
      if (seen.has(cursor.id)) fail(`hierarchy cycle at page "${cursor.id}"`);
      seen.add(cursor.id);
      cursor = byId.get(cursor.parentId);
    }
  }
  if (!isText(value.entry)) fail('entry must be a page id');
  const entryPage = byId.get(value.entry);
  if (!entryPage) fail(`entry names unknown page "${value.entry}"`);
  if (entryPage.external !== undefined)
    fail(`entry page "${entryPage.id}" cannot be an external boundary`);
  if (!Array.isArray(value.flows)) fail('flows must be an array');
  const flows = value.flows.map((flow, index) => validateFlow(flow, `flows[${index}]`, fail));
  const flowIds = new Set<string>();
  for (const flow of flows) {
    if (flowIds.has(flow.id)) fail(`duplicate flow id "${flow.id}"`);
    flowIds.add(flow.id);
    for (const pageId of flow.pageIds) {
      if (!byId.has(pageId)) fail(`flow "${flow.id}" names unknown page "${pageId}"`);
    }
  }
  if (!Array.isArray(value.trialPageIds) || value.trialPageIds.length === 0)
    fail('trialPageIds must be a non-empty array');
  const trialPageIds: string[] = [];
  for (const pageId of value.trialPageIds) {
    if (!isText(pageId)) fail('trialPageIds must be non-empty page ids');
    if (!byId.has(pageId)) fail(`trialPageIds names unknown page "${pageId}"`);
    if (byId.get(pageId)?.external !== undefined)
      fail(`trialPageIds must not include external boundary "${pageId}"`);
    if (trialPageIds.includes(pageId)) fail(`duplicate trial page id "${pageId}"`);
    trialPageIds.push(pageId);
  }
  if (!trialPageIds.includes(entryPage.id))
    fail(`trialPageIds must include the entry page "${entryPage.id}"`);
  return {
    kind: 'website-plan',
    schemaVersion: 1,
    title: value.title,
    entry: entryPage.id,
    pages,
    flows,
    trialPageIds,
  };
}

/** Parse a reviewed Markdown plan and validate its single typed structure block. */
export function parseWebsitePlan(markdown: string, sourceLabel = 'website plan'): WebsitePlan {
  const fail = (reason: string): never => {
    throw new WebsitePlanError(sourceLabel, reason);
  };
  const block = extractPlanBlock(markdown, sourceLabel, fail);
  let parsed: unknown;
  try {
    parsed = JSON.parse(block);
  } catch (error) {
    fail(`invalid JSON (${error instanceof Error ? error.message : String(error)})`);
  }
  return validatePlan(parsed, fail);
}

/** Read and validate a plan file; the thrown error names the source path. */
export function readWebsitePlan(filePath: string): WebsitePlan {
  let markdown: string;
  try {
    markdown = readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new WebsitePlanError(
      filePath,
      `cannot read file (${error instanceof Error ? error.message : String(error)})`,
    );
  }
  return parseWebsitePlan(markdown, filePath);
}

/** Stable metadata handed to the browser bundle; prose never leaves the build. */
export function websitePlanMetadata(plan: WebsitePlan): WebsitePlanMetadata {
  const canonical = JSON.stringify(plan);
  return {
    ...(JSON.parse(canonical) as WebsitePlan),
    planRevision: createHash('sha256').update(canonical).digest('hex'),
  };
}

export interface WebsitePlanSummary {
  planRevision: string;
  title: string;
  entry: string;
  /** required = required internal pages; optional = pages with required false; external = pages with an `external` boundary. */
  pages: { total: number; required: number; optional: number; external: number };
  /** Required internal page ids grouped by `type`; types in first-appearance order, ids in plan order. */
  requiredByType: Array<{ type: string; pageIds: string[] }>;
  externalPageIds: string[];
  /** Journeys in plan order. */
  flows: Array<{
    id: string;
    label: string;
    pageIds: string[];
    success: string;
    requiredStates: string[];
  }>;
  trialPageIds: string[];
}

/** Deterministic structural facts a handoff states; computed from the validated plan only. */
export function summarizeWebsitePlan(plan: WebsitePlan): WebsitePlanSummary {
  // A WebsitePlanMetadata input would hash its own planRevision annotation;
  // the validated fields alone are canonical.
  const validated = { ...(plan as WebsitePlan & { planRevision?: string }) };
  delete validated.planRevision;
  const byType = new Map<string, string[]>();
  for (const page of plan.pages) {
    if (page.external !== undefined || !page.required) continue;
    const ids = byType.get(page.type) ?? [];
    if (ids.length === 0) byType.set(page.type, ids);
    ids.push(page.id);
  }
  return {
    planRevision: websitePlanMetadata(validated).planRevision,
    title: plan.title,
    entry: plan.entry,
    pages: {
      total: plan.pages.length,
      required: plan.pages.filter((page) => page.external === undefined && page.required).length,
      optional: plan.pages.filter((page) => !page.required).length,
      external: plan.pages.filter((page) => page.external !== undefined).length,
    },
    requiredByType: [...byType].map(([type, pageIds]) => ({ type, pageIds })),
    externalPageIds: plan.pages
      .filter((page) => page.external !== undefined)
      .map((page) => page.id),
    flows: plan.flows.map((flow) => ({
      id: flow.id,
      label: flow.label,
      pageIds: [...flow.pageIds],
      success: flow.success,
      requiredStates: flow.requiredStates === undefined ? [] : [...flow.requiredStates],
    })),
    trialPageIds: [...plan.trialPageIds],
  };
}
