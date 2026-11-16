/**
 * Derived sitemap review: interactive HTML and FreeMind `.mm` views of a
 * validated website plan. The plan stays the single structural authority;
 * these artifacts are disposable review copies and never edit sources.
 */
import { renderKamiTemplate } from '../../../../shared/ui.js';
import { type WebsitePlanMetadata, type WebsitePlanPage } from '../../../../shared/website-plan.js';
import { EXIT, type ExitCode } from '../../../../shared/exit-codes.js';
import {
  EDITABLE_PRIMITIVES,
  REVIEW_STYLES,
  type CommonPatternLibrary,
  type PageTypeDocument,
  type ReviewStyleId,
} from './review-presentation.js';

export class SitemapReviewError extends Error {
  readonly code: ExitCode;
  constructor(code: ExitCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'SitemapReviewError';
    this.code = code;
  }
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
  let out = '';
  for (const ch of value) {
    if (ch === '&') out += '&amp;';
    else if (ch === '<') out += '&lt;';
    else if (ch === '>') out += '&gt;';
    else if (ch === '"') out += '&quot;';
    else if (ch === "'") out += '&apos;';
    else {
      const cp = ch.codePointAt(0)!;
      if (cp === 0x09 || cp === 0x0a || cp === 0x0d || cp < 0x20 || cp > 0x7e) {
        out += `&#x${cp.toString(16).toUpperCase()};`;
      } else {
        out += ch;
      }
    }
  }
  return out;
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

export function buildModel(plan: WebsitePlanMetadata): SitemapModel {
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

export interface SitemapPresentation {
  shells: Record<ReviewStyleId, string>;
  tokenCss: Record<ReviewStyleId, string>;
  cssNames: Record<string, string>;
  selectedStyle: ReviewStyleId;
  commonPatterns: CommonPatternLibrary;
  pageTypes: PageTypeDocument;
  styleTokens: Record<string, Record<string, { $value: unknown; $type: string }>>;
  reviewRevision: string;
}

export interface ReviewDocumentAssets {
  /** Local layout CSS (`review.css`). */
  css: string;
  /** Planner binder (`review.js`). */
  js: string;
  /** Authored document source (`review-document.html`). */
  document: string;
  /** Shared presentation CSS (`kami-ui/presentation.css`). */
  sharedCss: string;
  /** Pinned vendor stylesheet. */
  vendorCss: string;
  /** Pinned Basecoat runtime. */
  vendorRuntime: string;
  /** Pinned Basecoat Tabs controller. */
  vendorTabs: string;
}

export function renderSitemapHtml(options: {
  plan: WebsitePlanMetadata;
  sourceRef: string;
  presentation: SitemapPresentation;
  assets: ReviewDocumentAssets;
  mode: 'snapshot' | 'live';
}): string {
  const { plan, sourceRef, presentation, assets, mode } = options;
  const modeLabel = mode === 'live' ? 'Live preview' : 'Review snapshot';
  const tokenMeta = {
    editable: EDITABLE_PRIMITIVES.map(({ path, kind, min, max, unit, choices }) => ({
      path,
      kind,
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max } : {}),
      ...(unit !== undefined ? { unit } : {}),
      ...(choices !== undefined ? { choices } : {}),
    })),
    styles: REVIEW_STYLES,
  };
  const payload = {
    plan,
    planRevision: plan.planRevision,
    reviewRevision: presentation.reviewRevision,
    sourceRef,
    mode,
    selectedStyle: presentation.selectedStyle,
    styles: Object.fromEntries(
      (Object.keys(presentation.shells) as ReviewStyleId[]).map((style) => [style, { template: presentation.shells[style] }]),
    ),
    tokenCssNames: presentation.cssNames,
    commonPatterns: presentation.commonPatterns,
    pageTypes: presentation.pageTypes,
    styleTokens: presentation.styleTokens,
    reviewStyles: REVIEW_STYLES,
    tokenMeta,
  };
  const data = JSON.stringify(payload).replace(/</g, '\\u003c');
  const tokenCss = (Object.keys(presentation.tokenCss) as ReviewStyleId[])
    .map((style) => presentation.tokenCss[style])
    .join('\n');
  let documentHtml = renderKamiTemplate(
    assets.document,
    {
      modeLabel,
      title: `${plan.title} — sitemap review`,
      identity: `Plan ${plan.planRevision} · review ${presentation.reviewRevision} · style ${presentation.selectedStyle}`,
      sourcePlan: `${sourceRef} · revision ${plan.planRevision}`,
      reviewId: `revision ${presentation.reviewRevision}`,
    },
  );
  const liveOpen = '<div class="review-actions" id="actions-live">';
  const snapshotOpen = '<div class="review-actions" id="actions-snapshot" hidden>';
  if (!documentHtml.includes(liveOpen) || !documentHtml.includes(snapshotOpen)) {
    throw new SitemapReviewError(EXIT.VALIDATION, 'review document is missing a mode action group');
  }
  if (mode === 'snapshot') {
    documentHtml = documentHtml
      .replace(liveOpen, '<div class="review-actions" id="actions-live" hidden>')
      .replace(snapshotOpen, '<div class="review-actions" id="actions-snapshot">');
  }
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtmlText(plan.title)} — Sitemap review (${modeLabel})</title>\n<style>\n${assets.vendorCss}\n</style>\n<style id="sitemap-token-css">\n${tokenCss}\n</style>\n<style>\n${assets.sharedCss}\n</style>\n<style>\n${assets.css}\n</style>\n</head>\n<body data-review-style="${presentation.selectedStyle}">\n<div class="banner" id="live-banner" role="alert" hidden></div>\n<div id="app" class="tabs kami-review-views">${documentHtml}</div>\n<script type="application/json" id="sitemap-presentation">${data}</script>\n<script id="sitemap-mode">window.__sitemapMode=${JSON.stringify(mode)};</script>\n<script>\n${assets.vendorRuntime}\n</script>\n<script>\n${assets.vendorTabs}\n</script>\n<script>\n${assets.js}\n</script>\n</body>\n</html>\n`;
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
