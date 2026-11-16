/**
 * Derived sitemap review: read-only HTML and FreeMind `.mm` views of a
 * validated website plan. The plan stays the single structural authority;
 * these artifacts are disposable review copies and never edit sources.
 */
import { existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, parse as parsePath, relative, resolve, sep } from 'node:path';
import { EXIT, type ExitCode } from '../../../../shared/exit-codes.js';
import { parseWebsitePlan, websitePlanMetadata, type WebsitePlanMetadata, type WebsitePlanPage } from '../../../../shared/website-plan.js';

export interface SitemapAssets {
  css: string;
  js: string;
}

export class SitemapReviewError extends Error {
  readonly code: ExitCode;
  constructor(code: ExitCode, message: string) {
    super(message);
    this.name = 'SitemapReviewError';
    this.code = code;
  }
}

/** Read the packaged review assets; caller supplies the installed skill root. */
export function loadSitemapAssets(packageRoot: string): SitemapAssets {
  const cssPath = join(packageRoot, 'assets', 'sitemap-review', 'review.css');
  const jsPath = join(packageRoot, 'assets', 'sitemap-review', 'review.js');
  for (const file of [cssPath, jsPath]) {
    if (!existsSync(file)) {
      throw new SitemapReviewError(EXIT.GENERIC, `review asset missing: ${file}`);
    }
  }
  return { css: readFileSync(cssPath, 'utf8'), js: readFileSync(jsPath, 'utf8') };
}

export function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** XML 1.0 characters that can never appear, even escaped: C0 controls outside tab/LF/CR, noncharacters, and lone surrogates. */
function assertXmlText(value: string, field: string): void {
  for (const ch of value) {
    const cp = ch.codePointAt(0)!;
    const forbidden =
      cp <= 0x08 || cp === 0x0b || cp === 0x0c || (cp >= 0x0e && cp <= 0x1f) || cp === 0xfffe || cp === 0xffff || (cp >= 0xd800 && cp <= 0xdfff);
    if (forbidden) {
      throw new SitemapReviewError(EXIT.VALIDATION, `unrepresentable XML character in ${field}`);
    }
  }
}

export function escapeXmlText(value: string, field: string): string {
  assertXmlText(value, field);
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/[\t\n\r]/g, (ch) => `&#x${ch.charCodeAt(0).toString(16).toUpperCase()};`)
    .replace(/[^\t\n\r -~]/g, (ch) => `&#x${ch.codePointAt(0)!.toString(16).toUpperCase()};`);
}

interface SitemapNode {
  page: WebsitePlanPage;
  children: SitemapNode[];
}

interface SitemapModel {
  roots: SitemapNode[];
  byId: Map<string, SitemapNode>;
  requiredInternal: WebsitePlanPage[];
  requiredTypes: string[];
  external: WebsitePlanPage[];
  optionalInternal: WebsitePlanPage[];
}

function buildModel(plan: WebsitePlanMetadata): SitemapModel {
  const byId = new Map<string, SitemapNode>();
  for (const page of plan.pages) byId.set(page.id, { page, children: [] });
  const roots: SitemapNode[] = [];
  for (const page of plan.pages) {
    const node = byId.get(page.id)!;
    if (page.parentId === undefined) roots.push(node);
    else byId.get(page.parentId)?.children.push(node);
  }
  const requiredInternal = plan.pages.filter((p) => p.required && p.external === undefined);
  const requiredTypes = [...new Set(requiredInternal.map((p) => p.type))].sort();
  return {
    roots,
    byId,
    requiredInternal,
    requiredTypes,
    external: plan.pages.filter((p) => p.external !== undefined),
    optionalInternal: plan.pages.filter((p) => !p.required && p.external === undefined),
  };
}

function flowsForPage(plan: WebsitePlanMetadata, pageId: string): string[] {
  return plan.flows.filter((f) => f.pageIds.includes(pageId)).map((f) => f.label);
}

function pageBadges(page: WebsitePlanPage, plan: WebsitePlanMetadata): string {
  const badges: string[] = [page.type];
  if (page.id === plan.entry) badges.push('entry');
  badges.push(page.required ? 'required' : 'optional');
  if (page.external !== undefined) badges.push('external boundary');
  if (plan.trialPageIds.includes(page.id)) badges.push('style trial');
  return badges.join(' · ');
}

function renderTreeHtml(model: SitemapModel, plan: WebsitePlanMetadata): string {
  let html = `<ul class="tree" role="tree" aria-label="Sitemap hierarchy" data-entry="${escapeHtmlText(plan.entry)}">`;
  // Iterative depth-first walk: no recursion, safe for deep hierarchies.
  // Render roots in authored order via an explicit stack (LIFO, so push reversed).
  const pending: { node: SitemapNode; state: 'open' | 'close' }[] = [];
  for (let i = model.roots.length - 1; i >= 0; i--) pending.push({ node: model.roots[i]!, state: 'open' });
  while (pending.length > 0) {
    const item = pending.pop()!;
    if (item.state === 'open') {
      const p = item.node.page;
      html += `<li role="treeitem"><a class="node${p.external !== undefined ? ' is-external' : ''}${p.required ? '' : ' is-optional'}" href="#page=${escapeHtmlText(p.id)}" data-page="${escapeHtmlText(p.id)}"><span class="node-label">${escapeHtmlText(p.label)}</span> <span class="node-id">${escapeHtmlText(p.id)}</span></a><span class="badges">${escapeHtmlText(pageBadges(p, plan))}</span>`;
      if (item.node.children.length > 0) {
        html += '<ul role="group">';
        pending.push({ node: item.node, state: 'close' });
        for (let i = item.node.children.length - 1; i >= 0; i--) pending.push({ node: item.node.children[i]!, state: 'open' });
      } else {
        html += '</li>';
      }
    } else {
      html += '</ul></li>';
    }
  }
  return html + '</ul>';
}

function renderDetailHtml(model: SitemapModel, plan: WebsitePlanMetadata): string {
  let html = '';
  for (const page of plan.pages) {
    const journeys = flowsForPage(plan, page.id);
    html += `<section class="detail" id="page-${escapeHtmlText(page.id)}" hidden>\n<h3>${escapeHtmlText(page.label)}</h3>\n<dl>\n<dt>ID</dt><dd><code>${escapeHtmlText(page.id)}</code></dd>\n<dt>Type</dt><dd>${escapeHtmlText(page.type)}</dd>\n<dt>Status</dt><dd>${page.required ? 'required' : 'optional'}${page.external !== undefined ? ' · external boundary' : ''}${plan.trialPageIds.includes(page.id) ? ' · style trial' : ''}</dd>\n<dt>Reason</dt><dd>${escapeHtmlText(page.reason)}</dd>\n`;
    if (page.evidence !== undefined) html += `<dt>Evidence</dt><dd>${escapeHtmlText(page.evidence)}</dd>\n`;
    if (page.content !== undefined) html += `<dt>Content</dt><dd>${escapeHtmlText(page.content)}</dd>\n`;
    if (page.params !== undefined) html += `<dt>Parameters</dt><dd><code>${escapeHtmlText(JSON.stringify(page.params))}</code></dd>\n`;
    if (page.external !== undefined) html += `<dt>Boundary</dt><dd>${escapeHtmlText(page.external)}</dd>\n`;
    html += `</dl>\n<p>In journeys: ${journeys.length > 0 ? escapeHtmlText(journeys.join(', ')) : 'none'}</p>\n</section>\n`;
  }
  return html;
}

function renderFlowsHtml(plan: WebsitePlanMetadata, model: SitemapModel): string {
  if (plan.flows.length === 0) return '<p>No journeys recorded.</p>';
  let html = '<label class="flow-picker" for="flow-select">Journey</label>\n<select id="flow-select">\n';
  for (const flow of plan.flows) {
    html += `<option value="${escapeHtmlText(flow.id)}">${escapeHtmlText(flow.label)}</option>\n`;
  }
  html += '</select>\n';
  for (const flow of plan.flows) {
    html += `<section class="flow" id="flow-${escapeHtmlText(flow.id)}" hidden>\n<h3>${escapeHtmlText(flow.label)}</h3>\n<p><strong>Goal:</strong> ${escapeHtmlText(flow.goal ?? '—')}</p>\n<p><strong>Success:</strong> ${escapeHtmlText(flow.success)}</p>\n<ol>\n`;
    flow.pageIds.forEach((pageId, index) => {
      const page = model.byId.get(pageId);
      const label = page !== undefined ? page.page.label : pageId;
      html += `<li><span class="step-num">${index + 1}</span> <a href="#page=${escapeHtmlText(pageId)}">${escapeHtmlText(label)}</a> <span class="node-id">${escapeHtmlText(pageId)}</span></li>\n`;
    });
    html += '</ol>\n';
    if (flow.requiredStates !== undefined && flow.requiredStates.length > 0) {
      html += `<p><strong>Blocking states:</strong> ${escapeHtmlText(flow.requiredStates.join('; '))}</p>\n`;
    }
    if (flow.boundary !== undefined) html += `<p><strong>External boundary:</strong> ${escapeHtmlText(flow.boundary)}</p>\n`;
    html += '</section>\n';
  }
  return html;
}

function renderTypeSummary(model: SitemapModel, plan: WebsitePlanMetadata): string {
  const groups = new Map<string, WebsitePlanPage[]>();
  for (const page of plan.pages) {
    const list = groups.get(page.type) ?? [];
    list.push(page);
    groups.set(page.type, list);
  }
  let html = '<ul class="types">\n';
  for (const [type, pages] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const required = pages.filter((p) => p.required && p.external === undefined).length;
    html += `<li><strong>${escapeHtmlText(type)}</strong> — ${pages.length} destination${pages.length === 1 ? '' : 's'} (${required} required): ${pages
      .map((p) => `<a href="#page=${escapeHtmlText(p.id)}">${escapeHtmlText(p.label)}</a>`)
      .join(', ')}</li>\n`;
  }
  return html + '</ul>\n';
}

export function renderSitemapHtml(
  plan: WebsitePlanMetadata,
  sourceRef: string,
  assets: SitemapAssets,
  mode: 'snapshot' | 'live',
): string {
  const model = buildModel(plan);
  const modeLabel = mode === 'live' ? 'Live preview' : 'Review snapshot';
  const data = JSON.stringify({ revision: plan.planRevision, mode });
  const body =
    `<p class="source">Source plan: <code>${escapeHtmlText(sourceRef)}</code> · revision <code>${escapeHtmlText(plan.planRevision)}</code></p>\n` +
    `<p class="disclaimer">Approval is recorded in the source plan; this view is not approval evidence.</p>\n` +
    `<section aria-label="Coverage summary"><h2>Planned coverage</h2><ul class="counts">` +
    `<li>${model.requiredInternal.length} required internal destinations</li>` +
    `<li>${model.requiredTypes.length} required internal page types</li>` +
    `<li>${model.external.length} external boundaries</li>` +
    `<li>${plan.flows.length} journeys</li>` +
    `</ul></section>\n` +
    `<div class="columns"><section aria-label="Sitemap hierarchy"><h2>Sitemap</h2><div class="tree-scroll">${renderTreeHtml(model, plan)}</div></section>\n` +
    `<section aria-label="Details"><h2>Details</h2><div id="detail-default"><p>Select a destination or journey.</p></div>${renderDetailHtml(model, plan)}${renderFlowsHtml(plan, model)}</section></div>\n` +
    `<section aria-label="Page types"><h2>Page types</h2>${renderTypeSummary(model, plan)}</section>\n`;
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtmlText(plan.title)} — Sitemap review (${modeLabel})</title>\n<style>\n${assets.css}\n</style>\n</head>\n<body>\n<header><p class="eyebrow">${modeLabel}</p><h1>${escapeHtmlText(plan.title)} — sitemap review</h1></header>\n<div class="banner" id="live-banner" role="alert" hidden></div>\n<main>${body}</main>\n<script type="application/json" id="sitemap-data">${data.replace(/</g, '\\u003c')}</script>\n<script>window.__sitemapMode=${JSON.stringify(mode)};</script>\n<script>\n${assets.js}\n</script>\n</body>\n</html>\n`;
}

export function renderSitemapMm(plan: WebsitePlanMetadata, sourceRef: string): string {
  const lines: string[] = ['<map version="1.0.1">'];
  const open = (id: string, text: string) => lines.push(`<node ID="${id}" TEXT="${escapeXmlText(text, 'node text')}">`);
  const leaf = (id: string, text: string) => lines.push(`<node ID="${id}" TEXT="${escapeXmlText(text, 'node text')}"/>`);
  const close = () => lines.push('</node>');
  open('root', plan.title);
  open('meta', 'Source and revision');
  leaf('meta-source', `Source: ${sourceRef}`);
  leaf('meta-revision', `Revision: ${plan.planRevision}`);
  leaf('meta-approval', 'Approval is recorded in the source plan; this view is not approval evidence.');
  close();
  open('sitemap', 'Sitemap');
  // Iterative pre-order walk preserving authored sibling order; an explicit
  // stack keeps deep hierarchies off the call stack.
  const roots = plan.pages.filter((p) => p.parentId === undefined);
  const childrenOf = (id: string): WebsitePlanPage[] => plan.pages.filter((p) => p.parentId === id);
  const emitOpen = (page: WebsitePlanPage): void => {
    const designation = page.external !== undefined ? 'external boundary' : page.required ? 'required' : 'optional';
    open(`page-${page.id}`, `${page.label} [${page.id}] · ${page.type} · ${designation}`);
  };
  const pending: { node: WebsitePlanPage; childIndex: number }[] = [...roots].reverse().map((node) => ({ node, childIndex: -1 }));
  while (pending.length > 0) {
    const frame = pending[pending.length - 1]!;
    if (frame.childIndex === -1) {
      emitOpen(frame.node);
      frame.childIndex = 0;
    }
    const children = childrenOf(frame.node.id);
    if (frame.childIndex < children.length) {
      const child = children[frame.childIndex]!;
      frame.childIndex += 1;
      pending.push({ node: child, childIndex: -1 });
    } else {
      close();
      pending.pop();
    }
  }
  close();
  open('types', 'Page types');
  const groups = new Map<string, WebsitePlanPage[]>();
  for (const page of plan.pages) {
    const list = groups.get(page.type) ?? [];
    list.push(page);
    groups.set(page.type, list);
  }
  let typeIndex = 0;
  for (const [type, pages] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    typeIndex += 1;
    open(`type-${typeIndex}`, `${type} (${pages.length})`);
    for (const page of pages) leaf(`type-${typeIndex}-page-${page.id}`, `${page.label} [${page.id}]`);
    close();
  }
  close();
  open('flows', 'Journeys');
  plan.flows.forEach((flow) => {
    open(`flow-${flow.id}`, flow.label);
    leaf(`flow-${flow.id}-goal`, `Goal: ${flow.goal ?? '—'}`);
    leaf(`flow-${flow.id}-success`, `Success: ${flow.success}`);
    open(`flow-${flow.id}-steps`, 'Steps');
    flow.pageIds.forEach((pageId, stepIndex) => {
      const page = plan.pages.find((p) => p.id === pageId);
      leaf(`flow-${flow.id}-step-${stepIndex + 1}`, `${stepIndex + 1}. ${page?.label ?? pageId} [${pageId}]`);
    });
    close();
    if (flow.requiredStates !== undefined && flow.requiredStates.length > 0) {
      leaf(`flow-${flow.id}-blocking`, `Blocking states: ${flow.requiredStates.join('; ')}`);
    }
    if (flow.boundary !== undefined) leaf(`flow-${flow.id}-boundary`, `External boundary: ${flow.boundary}`);
    close();
  });
  close();
  close();
  lines.push('</map>');
  return lines.join('\n') + '\n';
}

export function exportSitemapReview(options: {
  planPath: string;
  outDir: string;
  assets: SitemapAssets;
}): { planRevision: string; htmlPath: string; mmPath: string } {
  const planAbs = resolve(options.planPath);
  const outAbs = resolve(options.outDir);
  let markdown: string;
  try {
    markdown = readFileSync(planAbs, 'utf8');
  } catch (error) {
    throw new SitemapReviewError(EXIT.VALIDATION, `cannot read plan (${error instanceof Error ? error.message : String(error)})`);
  }
  let plan: WebsitePlanMetadata;
  try {
    plan = websitePlanMetadata(parseWebsitePlan(markdown, planAbs));
  } catch (error) {
    if (error instanceof SitemapReviewError) throw error;
    throw new SitemapReviewError(EXIT.VALIDATION, error instanceof Error ? error.message : String(error));
  }
  const sourceRef = relative(outAbs, planAbs).split(sep).join('/');
  const html = renderSitemapHtml(plan, sourceRef, options.assets, 'snapshot');
  const mm = renderSitemapMm(plan, sourceRef);
  assertEmptyDir(outAbs);
  const staging = mkdtempSync(join(dirname(outAbs), '.sitemap-review-'));
  try {
    writeFileSync(join(staging, 'sitemap.html'), html);
    writeFileSync(join(staging, 'sitemap.mm'), mm);
    assertEmptyDir(outAbs);
    if (existsSync(outAbs)) rmSync(outAbs, { recursive: true });
    renameSync(staging, outAbs);
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
  return { planRevision: plan.planRevision, htmlPath: join(outAbs, 'sitemap.html'), mmPath: join(outAbs, 'sitemap.mm') };
}

function assertEmptyDir(dir: string): void {
  if (dir === parsePath(dir).root) {
    throw new SitemapReviewError(EXIT.REFUSAL, `refusing to publish into filesystem root: ${dir}`);
  }
  let stat;
  try {
    stat = lstatSync(dir);
  } catch {
    return;
  }
  if (stat.isSymbolicLink()) throw new SitemapReviewError(EXIT.REFUSAL, `refusing symlinked output: ${dir}`);
  if (!stat.isDirectory()) throw new SitemapReviewError(EXIT.REFUSAL, `output destination is not a directory: ${dir}`);
  if (readdirSync(dir).length > 0) throw new SitemapReviewError(EXIT.REFUSAL, `output directory is not empty: ${dir}`);
}
