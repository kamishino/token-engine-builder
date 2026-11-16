#!/usr/bin/env node
import { existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, watch, writeFileSync } from "node:fs";
import { dirname, join, parse, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
//#region src/shared/exit-codes.ts
/**
* Standard exit code taxonomy for token-engine CLI and cores:
* - OK (0): Success.
* - GENERIC (1): Generic runtime or unclassified failure.
* - USAGE (2): Unknown command, missing argument, or invalid CLI flag.
* - REFUSAL (3): Guard refusal (destination exists, tampered files, unsafe path, missing audit stamp).
* - AUDIT (4): Contrast floor or unresolved alias audit gatekeeper failure.
* - VALIDATION (5): tokens.config.json schema validation, syntax, or JSON parse error.
*/
var EXIT = {
	OK: 0,
	GENERIC: 1,
	USAGE: 2,
	REFUSAL: 3,
	AUDIT: 4,
	VALIDATION: 5
};
//#endregion
//#region src/shared/paths.ts
/**
* Portable skill-relative path resolution.
*
* Bundled scripts live at `<skill>/scripts/<name>.mjs`; `templates/` and
* `assets/` sit beside `scripts/`. Resolving from `import.meta.url` keeps the
* skill working after it is moved to `~/.agents/skills/<skill-name>/` —
* never resolve these from `process.cwd()`.
*/
function scriptDir(importMetaUrl) {
	return dirname(fileURLToPath(importMetaUrl));
}
/** `<skill>/` root, one level above `scripts/`. */
function skillRoot(importMetaUrl) {
	return resolve(scriptDir(importMetaUrl), "..");
}
function hasFlag(argv, flag) {
	return argv.includes(flag);
}
/** Resolve a user-supplied path against cwd (outputs/specs are cwd-relative by design). */
function fromCwd(path) {
	return resolve(process.cwd(), path);
}
/** True when the module is invoked directly from the CLI rather than imported. */
function isMainModule(importMetaUrl, ...extraSuffixes) {
	if (process.argv[1] === void 0) return false;
	if (extraSuffixes.length > 0) {
		const entry = process.argv[1].replace(/\\/g, "/");
		return extraSuffixes.some((suffix) => entry.endsWith(suffix));
	}
	try {
		if (resolve(process.argv[1]) === resolve(fileURLToPath(importMetaUrl))) return true;
	} catch {}
	return false;
}
//#endregion
//#region src/shared/website-plan.ts
/**
* Website plan: the single source of structural facts for a multi-page prototype.
*
* The reviewed Markdown document keeps its narrative and exactly one fenced
* `json` block. This module extracts and validates that block at build time so
* the browser never parses prose or re-declares page structure by hand.
*/
var ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var EVIDENCE = {
	observed: true,
	estimated: true,
	proposed: true,
	unknown: true
};
var PAGE_KEYS = {
	id: true,
	label: true,
	type: true,
	parentId: true,
	required: true,
	reason: true,
	external: true,
	evidence: true,
	content: true,
	params: true
};
var FLOW_KEYS = {
	id: true,
	label: true,
	pageIds: true,
	success: true,
	goal: true,
	requiredStates: true,
	boundary: true
};
var ROOT_KEYS = {
	kind: true,
	schemaVersion: true,
	title: true,
	entry: true,
	pages: true,
	flows: true,
	trialPageIds: true
};
var WebsitePlanError = class extends Error {
	constructor(source, reason) {
		super(`Invalid website plan: ${source}: ${reason}`);
		this.name = "WebsitePlanError";
	}
};
function isObject(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isText(value) {
	return typeof value === "string" && value.trim() !== "";
}
function expectKeys(value, allowed, where, fail) {
	for (const key of Object.keys(value)) if (!allowed[key]) fail(`${where} has unsupported field "${key}"`);
}
/**
* Extract the single fenced JSON block from a plan document.
* Any other fenced block (for example `text`) is ignored.
*/
function extractPlanBlock(markdown, sourceLabel, fail) {
	const lines = markdown.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
	const blocks = [];
	let current = null;
	for (const line of lines) {
		if (current === null) {
			if (/^```json\s*$/i.test(line.trim())) current = [];
			continue;
		}
		if (/^```\s*$/.test(line.trim())) {
			blocks.push(current.join("\n"));
			current = null;
			continue;
		}
		current.push(line);
	}
	if (current !== null) fail(`${sourceLabel} has an unterminated json block`);
	if (blocks.length === 0) fail(`${sourceLabel} has no fenced json block`);
	if (blocks.length > 1) fail(`${sourceLabel} has ${blocks.length} fenced json blocks; keep exactly one`);
	return blocks[0] ?? "";
}
function validatePage(entry, where, fail) {
	if (!isObject(entry)) fail(`${where} must be an object`);
	expectKeys(entry, PAGE_KEYS, where, fail);
	if (!isText(entry.id)) fail(`${where} requires a non-empty id`);
	if (!ID_PATTERN.test(entry.id)) fail(`${where} id "${entry.id}" must be kebab-case (a-z, 0-9, hyphen)`);
	if (!isText(entry.label)) fail(`page "${entry.id}" requires a non-empty label`);
	if (!isText(entry.type)) fail(`page "${entry.id}" requires a non-empty type`);
	if (typeof entry.required !== "boolean") fail(`page "${entry.id}" requires a boolean required flag`);
	if (!isText(entry.reason)) fail(`page "${entry.id}" requires a reason`);
	const page = {
		id: entry.id,
		label: entry.label,
		type: entry.type,
		required: entry.required,
		reason: entry.reason
	};
	if (entry.parentId !== void 0) {
		if (!isText(entry.parentId)) fail(`page "${entry.id}" parentId must be a non-empty id`);
		page.parentId = entry.parentId;
	}
	if (entry.external !== void 0) {
		if (!isText(entry.external)) fail(`page "${entry.id}" external must be non-empty boundary text`);
		if (entry.required !== true) fail(`page "${entry.id}" marks an external boundary that is not required`);
		page.external = entry.external;
	}
	if (entry.evidence !== void 0) {
		if (typeof entry.evidence !== "string" || !EVIDENCE[entry.evidence]) fail(`page "${entry.id}" evidence must be observed, estimated, proposed or unknown`);
		page.evidence = entry.evidence;
	}
	if (entry.content !== void 0) {
		if (!isText(entry.content)) fail(`page "${entry.id}" content must be non-empty text`);
		page.content = entry.content;
	}
	if (entry.params !== void 0) {
		if (!isObject(entry.params)) fail(`page "${entry.id}" params must be an object of strings`);
		const params = {};
		for (const [key, value] of Object.entries(entry.params)) {
			if (typeof value !== "string") fail(`page "${entry.id}" params.${key} must be a string`);
			params[key] = value;
		}
		page.params = params;
	}
	return page;
}
function validateFlow(entry, where, fail) {
	if (!isObject(entry)) fail(`${where} must be an object`);
	expectKeys(entry, FLOW_KEYS, where, fail);
	if (!isText(entry.id)) fail(`${where} requires a non-empty id`);
	if (!ID_PATTERN.test(entry.id)) fail(`${where} id "${entry.id}" must be kebab-case (a-z, 0-9, hyphen)`);
	if (!isText(entry.label)) fail(`flow "${entry.id}" requires a non-empty label`);
	if (!isText(entry.success)) fail(`flow "${entry.id}" requires a success condition`);
	if (!Array.isArray(entry.pageIds) || entry.pageIds.length === 0) fail(`flow "${entry.id}" requires at least one page`);
	for (const pageId of entry.pageIds) if (!isText(pageId)) fail(`flow "${entry.id}" pageIds must be non-empty strings`);
	const flow = {
		id: entry.id,
		label: entry.label,
		pageIds: entry.pageIds,
		success: entry.success
	};
	if (entry.goal !== void 0) {
		if (!isText(entry.goal)) fail(`flow "${entry.id}" goal must be non-empty text`);
		flow.goal = entry.goal;
	}
	if (entry.requiredStates !== void 0) {
		if (!Array.isArray(entry.requiredStates) || entry.requiredStates.some((state) => !isText(state))) fail(`flow "${entry.id}" requiredStates must be an array of non-empty strings`);
		flow.requiredStates = entry.requiredStates;
	}
	if (entry.boundary !== void 0) {
		if (!isText(entry.boundary)) fail(`flow "${entry.id}" boundary must be non-empty text`);
		flow.boundary = entry.boundary;
	}
	return flow;
}
function validatePlan(value, fail) {
	if (!isObject(value)) fail("the fenced block must contain a JSON object");
	expectKeys(value, ROOT_KEYS, "the plan", fail);
	if (value.kind !== "website-plan") fail("kind must be \"website-plan\"");
	if (value.schemaVersion !== 1) fail(`schemaVersion must be 1, got ${JSON.stringify(value.schemaVersion)}`);
	if (!isText(value.title)) fail("title must be a non-empty string");
	if (!Array.isArray(value.pages) || value.pages.length === 0) fail("pages must be a non-empty array");
	const pages = value.pages.map((page, index) => validatePage(page, `pages[${index}]`, fail));
	const byId = /* @__PURE__ */ new Map();
	for (const page of pages) {
		if (byId.has(page.id)) fail(`duplicate page id "${page.id}"`);
		byId.set(page.id, page);
	}
	for (const page of pages) {
		if (page.parentId === void 0) continue;
		if (!byId.has(page.parentId)) fail(`page "${page.id}" names unknown parent "${page.parentId}"`);
		if (page.parentId === page.id) fail(`page "${page.id}" cannot be its own parent`);
	}
	for (const page of pages) {
		const seen = /* @__PURE__ */ new Set();
		let cursor = page;
		while (cursor && cursor.parentId !== void 0) {
			if (seen.has(cursor.id)) fail(`hierarchy cycle at page "${cursor.id}"`);
			seen.add(cursor.id);
			cursor = byId.get(cursor.parentId);
		}
	}
	if (!isText(value.entry)) fail("entry must be a page id");
	const entryPage = byId.get(value.entry);
	if (!entryPage) fail(`entry names unknown page "${value.entry}"`);
	if (entryPage.external !== void 0) fail(`entry page "${entryPage.id}" cannot be an external boundary`);
	if (!Array.isArray(value.flows)) fail("flows must be an array");
	const flows = value.flows.map((flow, index) => validateFlow(flow, `flows[${index}]`, fail));
	const flowIds = /* @__PURE__ */ new Set();
	for (const flow of flows) {
		if (flowIds.has(flow.id)) fail(`duplicate flow id "${flow.id}"`);
		flowIds.add(flow.id);
		for (const pageId of flow.pageIds) if (!byId.has(pageId)) fail(`flow "${flow.id}" names unknown page "${pageId}"`);
	}
	if (!Array.isArray(value.trialPageIds) || value.trialPageIds.length === 0) fail("trialPageIds must be a non-empty array");
	const trialPageIds = [];
	for (const pageId of value.trialPageIds) {
		if (!isText(pageId)) fail("trialPageIds must be non-empty page ids");
		if (!byId.has(pageId)) fail(`trialPageIds names unknown page "${pageId}"`);
		if (byId.get(pageId)?.external !== void 0) fail(`trialPageIds must not include external boundary "${pageId}"`);
		if (trialPageIds.includes(pageId)) fail(`duplicate trial page id "${pageId}"`);
		trialPageIds.push(pageId);
	}
	if (!trialPageIds.includes(entryPage.id)) fail(`trialPageIds must include the entry page "${entryPage.id}"`);
	return {
		kind: "website-plan",
		schemaVersion: 1,
		title: value.title,
		entry: entryPage.id,
		pages,
		flows,
		trialPageIds
	};
}
/** Parse a reviewed Markdown plan and validate its single typed structure block. */
function parseWebsitePlan(markdown, sourceLabel = "website plan") {
	const fail = (reason) => {
		throw new WebsitePlanError(sourceLabel, reason);
	};
	const block = extractPlanBlock(markdown, sourceLabel, fail);
	let parsed;
	try {
		parsed = JSON.parse(block);
	} catch (error) {
		fail(`invalid JSON (${error instanceof Error ? error.message : String(error)})`);
	}
	return validatePlan(parsed, fail);
}
/** Stable metadata handed to the browser bundle; prose never leaves the build. */
function websitePlanMetadata(plan) {
	const canonical = JSON.stringify(plan);
	return {
		...JSON.parse(canonical),
		planRevision: createHash("sha256").update(canonical).digest("hex")
	};
}
//#endregion
//#region src/skills/kami-design-site-plan/scripts/lib/review.ts
/**
* Derived sitemap review: read-only HTML and FreeMind `.mm` views of a
* validated website plan. The plan stays the single structural authority;
* these artifacts are disposable review copies and never edit sources.
*/
var SitemapReviewError = class extends Error {
	code;
	constructor(code, message) {
		super(message);
		this.name = "SitemapReviewError";
		this.code = code;
	}
};
/** Read the packaged review assets; caller supplies the installed skill root. */
function loadSitemapAssets(packageRoot) {
	const cssPath = join(packageRoot, "assets", "sitemap-review", "review.css");
	const jsPath = join(packageRoot, "assets", "sitemap-review", "review.js");
	for (const file of [cssPath, jsPath]) if (!existsSync(file)) throw new SitemapReviewError(EXIT.GENERIC, `review asset missing: ${file}`);
	return {
		css: readFileSync(cssPath, "utf8"),
		js: readFileSync(jsPath, "utf8")
	};
}
function escapeHtmlText(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/** XML 1.0 characters that can never appear, even escaped: C0 controls outside tab/LF/CR, noncharacters, and lone surrogates. */
function assertXmlText(value, field) {
	for (const ch of value) {
		const cp = ch.codePointAt(0);
		if (cp <= 8 || cp === 11 || cp === 12 || cp >= 14 && cp <= 31 || cp === 65534 || cp === 65535 || cp >= 55296 && cp <= 57343) throw new SitemapReviewError(EXIT.VALIDATION, `unrepresentable XML character in ${field}`);
	}
}
function escapeXmlText(value, field) {
	assertXmlText(value, field);
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;").replace(/[\t\n\r]/g, (ch) => `&#x${ch.charCodeAt(0).toString(16).toUpperCase()};`).replace(/[^\t\n\r -~]/g, (ch) => `&#x${ch.codePointAt(0).toString(16).toUpperCase()};`);
}
function buildModel(plan) {
	const byId = /* @__PURE__ */ new Map();
	for (const page of plan.pages) byId.set(page.id, {
		page,
		children: []
	});
	const roots = [];
	for (const page of plan.pages) {
		const node = byId.get(page.id);
		if (page.parentId === void 0) roots.push(node);
		else byId.get(page.parentId)?.children.push(node);
	}
	const requiredInternal = plan.pages.filter((p) => p.required && p.external === void 0);
	return {
		roots,
		byId,
		requiredInternal,
		requiredTypes: [...new Set(requiredInternal.map((p) => p.type))].sort(),
		external: plan.pages.filter((p) => p.external !== void 0),
		optionalInternal: plan.pages.filter((p) => !p.required && p.external === void 0)
	};
}
function flowsForPage(plan, pageId) {
	return plan.flows.filter((f) => f.pageIds.includes(pageId)).map((f) => f.label);
}
function pageBadges(page, plan) {
	const badges = [page.type];
	if (page.id === plan.entry) badges.push("entry");
	badges.push(page.required ? "required" : "optional");
	if (page.external !== void 0) badges.push("external boundary");
	if (plan.trialPageIds.includes(page.id)) badges.push("style trial");
	return badges.join(" · ");
}
function renderTreeHtml(model, plan) {
	let html = `<ul class="tree" role="tree" aria-label="Sitemap hierarchy" data-entry="${escapeHtmlText(plan.entry)}">`;
	const pending = [];
	for (let i = model.roots.length - 1; i >= 0; i--) pending.push({
		node: model.roots[i],
		state: "open"
	});
	while (pending.length > 0) {
		const item = pending.pop();
		if (item.state === "open") {
			const p = item.node.page;
			html += `<li role="treeitem"><a class="node${p.external !== void 0 ? " is-external" : ""}${p.required ? "" : " is-optional"}" href="#page=${escapeHtmlText(p.id)}" data-page="${escapeHtmlText(p.id)}"><span class="node-label">${escapeHtmlText(p.label)}</span> <span class="node-id">${escapeHtmlText(p.id)}</span></a><span class="badges">${escapeHtmlText(pageBadges(p, plan))}</span>`;
			if (item.node.children.length > 0) {
				html += "<ul role=\"group\">";
				pending.push({
					node: item.node,
					state: "close"
				});
				for (let i = item.node.children.length - 1; i >= 0; i--) pending.push({
					node: item.node.children[i],
					state: "open"
				});
			} else html += "</li>";
		} else html += "</ul></li>";
	}
	return html + "</ul>";
}
function renderDetailHtml(model, plan) {
	let html = "";
	for (const page of plan.pages) {
		const journeys = flowsForPage(plan, page.id);
		html += `<section class="detail" id="page-${escapeHtmlText(page.id)}" hidden>\n<h3>${escapeHtmlText(page.label)}</h3>\n<dl>\n<dt>ID</dt><dd><code>${escapeHtmlText(page.id)}</code></dd>\n<dt>Type</dt><dd>${escapeHtmlText(page.type)}</dd>\n<dt>Status</dt><dd>${page.required ? "required" : "optional"}${page.external !== void 0 ? " · external boundary" : ""}${plan.trialPageIds.includes(page.id) ? " · style trial" : ""}</dd>\n<dt>Reason</dt><dd>${escapeHtmlText(page.reason)}</dd>\n`;
		if (page.evidence !== void 0) html += `<dt>Evidence</dt><dd>${escapeHtmlText(page.evidence)}</dd>\n`;
		if (page.content !== void 0) html += `<dt>Content</dt><dd>${escapeHtmlText(page.content)}</dd>\n`;
		if (page.params !== void 0) html += `<dt>Parameters</dt><dd><code>${escapeHtmlText(JSON.stringify(page.params))}</code></dd>\n`;
		if (page.external !== void 0) html += `<dt>Boundary</dt><dd>${escapeHtmlText(page.external)}</dd>\n`;
		html += `</dl>\n<p>In journeys: ${journeys.length > 0 ? escapeHtmlText(journeys.join(", ")) : "none"}</p>\n</section>\n`;
	}
	return html;
}
function renderFlowsHtml(plan, model) {
	if (plan.flows.length === 0) return "<p>No journeys recorded.</p>";
	let html = "<label class=\"flow-picker\" for=\"flow-select\">Journey</label>\n<select id=\"flow-select\">\n";
	for (const flow of plan.flows) html += `<option value="${escapeHtmlText(flow.id)}">${escapeHtmlText(flow.label)}</option>\n`;
	html += "</select>\n";
	for (const flow of plan.flows) {
		html += `<section class="flow" id="flow-${escapeHtmlText(flow.id)}" hidden>\n<h3>${escapeHtmlText(flow.label)}</h3>\n<p><strong>Goal:</strong> ${escapeHtmlText(flow.goal ?? "—")}</p>\n<p><strong>Success:</strong> ${escapeHtmlText(flow.success)}</p>\n<ol>\n`;
		flow.pageIds.forEach((pageId, index) => {
			const page = model.byId.get(pageId);
			const label = page !== void 0 ? page.page.label : pageId;
			html += `<li><span class="step-num">${index + 1}</span> <a href="#page=${escapeHtmlText(pageId)}">${escapeHtmlText(label)}</a> <span class="node-id">${escapeHtmlText(pageId)}</span></li>\n`;
		});
		html += "</ol>\n";
		if (flow.requiredStates !== void 0 && flow.requiredStates.length > 0) html += `<p><strong>Blocking states:</strong> ${escapeHtmlText(flow.requiredStates.join("; "))}</p>\n`;
		if (flow.boundary !== void 0) html += `<p><strong>External boundary:</strong> ${escapeHtmlText(flow.boundary)}</p>\n`;
		html += "</section>\n";
	}
	return html;
}
function renderTypeSummary(model, plan) {
	const groups = /* @__PURE__ */ new Map();
	for (const page of plan.pages) {
		const list = groups.get(page.type) ?? [];
		list.push(page);
		groups.set(page.type, list);
	}
	let html = "<ul class=\"types\">\n";
	for (const [type, pages] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
		const required = pages.filter((p) => p.required && p.external === void 0).length;
		html += `<li><strong>${escapeHtmlText(type)}</strong> — ${pages.length} destination${pages.length === 1 ? "" : "s"} (${required} required): ${pages.map((p) => `<a href="#page=${escapeHtmlText(p.id)}">${escapeHtmlText(p.label)}</a>`).join(", ")}</li>\n`;
	}
	return html + "</ul>\n";
}
function renderSitemapHtml(plan, sourceRef, assets, mode) {
	const model = buildModel(plan);
	const modeLabel = mode === "live" ? "Live preview" : "Review snapshot";
	const data = JSON.stringify({
		revision: plan.planRevision,
		mode
	});
	const body = `<p class="source">Source plan: <code>${escapeHtmlText(sourceRef)}</code> · revision <code>${escapeHtmlText(plan.planRevision)}</code></p>\n<p class="disclaimer">Approval is recorded in the source plan; this view is not approval evidence.</p>\n<section aria-label="Coverage summary"><h2>Planned coverage</h2><ul class="counts"><li>${model.requiredInternal.length} required internal destinations</li><li>${model.requiredTypes.length} required internal page types</li><li>${model.external.length} external boundaries</li><li>${plan.flows.length} journeys</li></ul></section>\n<div class="columns"><section aria-label="Sitemap hierarchy"><h2>Sitemap</h2><div class="tree-scroll">${renderTreeHtml(model, plan)}</div></section>\n<section aria-label="Details"><h2>Details</h2><div id="detail-default"><p>Select a destination or journey.</p></div>${renderDetailHtml(model, plan)}${renderFlowsHtml(plan, model)}</section></div>\n<section aria-label="Page types"><h2>Page types</h2>${renderTypeSummary(model, plan)}</section>\n`;
	return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtmlText(plan.title)} — Sitemap review (${modeLabel})</title>\n<style>\n${assets.css}\n</style>\n</head>\n<body>\n<header><p class="eyebrow">${modeLabel}</p><h1>${escapeHtmlText(plan.title)} — sitemap review</h1></header>\n<div class="banner" id="live-banner" role="alert" hidden></div>\n<main>${body}</main>\n<script type="application/json" id="sitemap-data">${data.replace(/</g, "\\u003c")}<\/script>\n<script>window.__sitemapMode=${JSON.stringify(mode)};<\/script>\n<script>\n${assets.js}\n<\/script>\n</body>\n</html>\n`;
}
function renderSitemapMm(plan, sourceRef) {
	const lines = ["<map version=\"1.0.1\">"];
	const open = (id, text) => lines.push(`<node ID="${id}" TEXT="${escapeXmlText(text, "node text")}">`);
	const leaf = (id, text) => lines.push(`<node ID="${id}" TEXT="${escapeXmlText(text, "node text")}"/>`);
	const close = () => lines.push("</node>");
	open("root", plan.title);
	open("meta", "Source and revision");
	leaf("meta-source", `Source: ${sourceRef}`);
	leaf("meta-revision", `Revision: ${plan.planRevision}`);
	leaf("meta-approval", "Approval is recorded in the source plan; this view is not approval evidence.");
	close();
	open("sitemap", "Sitemap");
	const roots = plan.pages.filter((p) => p.parentId === void 0);
	const childrenOf = (id) => plan.pages.filter((p) => p.parentId === id);
	const emitOpen = (page) => {
		const designation = page.external !== void 0 ? "external boundary" : page.required ? "required" : "optional";
		open(`page-${page.id}`, `${page.label} [${page.id}] · ${page.type} · ${designation}`);
	};
	const pending = [...roots].reverse().map((node) => ({
		node,
		childIndex: -1
	}));
	while (pending.length > 0) {
		const frame = pending[pending.length - 1];
		if (frame.childIndex === -1) {
			emitOpen(frame.node);
			frame.childIndex = 0;
		}
		const children = childrenOf(frame.node.id);
		if (frame.childIndex < children.length) {
			const child = children[frame.childIndex];
			frame.childIndex += 1;
			pending.push({
				node: child,
				childIndex: -1
			});
		} else {
			close();
			pending.pop();
		}
	}
	close();
	open("types", "Page types");
	const groups = /* @__PURE__ */ new Map();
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
	open("flows", "Journeys");
	plan.flows.forEach((flow) => {
		open(`flow-${flow.id}`, flow.label);
		leaf(`flow-${flow.id}-goal`, `Goal: ${flow.goal ?? "—"}`);
		leaf(`flow-${flow.id}-success`, `Success: ${flow.success}`);
		open(`flow-${flow.id}-steps`, "Steps");
		flow.pageIds.forEach((pageId, stepIndex) => {
			const page = plan.pages.find((p) => p.id === pageId);
			leaf(`flow-${flow.id}-step-${stepIndex + 1}`, `${stepIndex + 1}. ${page?.label ?? pageId} [${pageId}]`);
		});
		close();
		if (flow.requiredStates !== void 0 && flow.requiredStates.length > 0) leaf(`flow-${flow.id}-blocking`, `Blocking states: ${flow.requiredStates.join("; ")}`);
		if (flow.boundary !== void 0) leaf(`flow-${flow.id}-boundary`, `External boundary: ${flow.boundary}`);
		close();
	});
	close();
	close();
	lines.push("</map>");
	return lines.join("\n") + "\n";
}
function exportSitemapReview(options) {
	const planAbs = resolve(options.planPath);
	const outAbs = resolve(options.outDir);
	let markdown;
	try {
		markdown = readFileSync(planAbs, "utf8");
	} catch (error) {
		throw new SitemapReviewError(EXIT.VALIDATION, `cannot read plan (${error instanceof Error ? error.message : String(error)})`);
	}
	let plan;
	try {
		plan = websitePlanMetadata(parseWebsitePlan(markdown, planAbs));
	} catch (error) {
		if (error instanceof SitemapReviewError) throw error;
		throw new SitemapReviewError(EXIT.VALIDATION, error instanceof Error ? error.message : String(error));
	}
	const sourceRef = relative(outAbs, planAbs).split(sep).join("/");
	const html = renderSitemapHtml(plan, sourceRef, options.assets, "snapshot");
	const mm = renderSitemapMm(plan, sourceRef);
	assertEmptyDir(outAbs);
	const staging = mkdtempSync(join(dirname(outAbs), ".sitemap-review-"));
	try {
		writeFileSync(join(staging, "sitemap.html"), html);
		writeFileSync(join(staging, "sitemap.mm"), mm);
		assertEmptyDir(outAbs);
		if (existsSync(outAbs)) rmSync(outAbs, { recursive: true });
		renameSync(staging, outAbs);
	} catch (error) {
		rmSync(staging, {
			recursive: true,
			force: true
		});
		throw error;
	}
	return {
		planRevision: plan.planRevision,
		htmlPath: join(outAbs, "sitemap.html"),
		mmPath: join(outAbs, "sitemap.mm")
	};
}
function assertEmptyDir(dir) {
	if (dir === parse(dir).root) throw new SitemapReviewError(EXIT.REFUSAL, `refusing to publish into filesystem root: ${dir}`);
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
//#endregion
//#region src/skills/kami-design-site-plan/scripts/lib/review-server.ts
/**
* Read-only local preview server for a website plan review.
*
* Serves the last-valid rendered view, pushes Server-Sent Events on validated
* changes, and never writes plans, exports, Git state, or the filesystem.
* The caller owns process signals: `close()` awaits full cleanup.
*/
function sendEvent(res, name, data) {
	res.write(`event: ${name}\ndata: ${data}\n\n`);
}
function boundPort(server) {
	const address = server.address();
	if (address === null || typeof address === "string") throw new Error("review server is not bound to a local port");
	return address.port;
}
async function startSitemapReview(options) {
	const planAbs = resolve(options.planPath);
	let markdown;
	try {
		markdown = readFileSync(planAbs, "utf8");
	} catch (error) {
		throw new Error(`cannot read plan (${error instanceof Error ? error.message : String(error)})`, { cause: error });
	}
	let plan;
	try {
		plan = websitePlanMetadata(parseWebsitePlan(markdown, planAbs));
	} catch (error) {
		throw new Error(error instanceof Error ? error.message : String(error), { cause: error });
	}
	const cwdRelative = relative(process.cwd(), planAbs).split(sep).join("/");
	const sourceRef = cwdRelative.startsWith("..") || cwdRelative === "" ? planAbs : cwdRelative;
	let html = renderSitemapHtml(plan, sourceRef, options.assets, "live");
	let revision = plan.planRevision;
	let error = null;
	const streams = /* @__PURE__ */ new Set();
	let debounce;
	let heartbeat;
	const broadcast = () => {
		const payload = JSON.stringify({
			revision,
			error
		});
		for (const stream of [...streams]) try {
			sendEvent(stream, "review", payload);
		} catch {
			streams.delete(stream);
		}
	};
	const reload = () => {
		let next;
		try {
			next = readFileSync(planAbs, "utf8");
		} catch (readError) {
			error = `Source plan unavailable (${readError instanceof Error ? readError.message : String(readError)})`;
			broadcast();
			return;
		}
		try {
			const nextPlan = websitePlanMetadata(parseWebsitePlan(next, planAbs));
			if (nextPlan.planRevision !== revision) {
				plan = nextPlan;
				revision = nextPlan.planRevision;
				html = renderSitemapHtml(plan, sourceRef, options.assets, "live");
			}
			error = null;
			broadcast();
		} catch (validationError) {
			error = validationError instanceof Error ? validationError.message : String(validationError);
			broadcast();
		}
	};
	const scheduleReload = () => {
		clearTimeout(debounce);
		debounce = setTimeout(() => {
			debounce = void 0;
			reload();
		}, 100);
	};
	let watcher;
	try {
		watcher = watch(dirname(planAbs), (_eventType, filename) => {
			if (filename !== void 0 && String(filename) !== planAbs.split(/[\\/]/).pop()) return;
			scheduleReload();
		});
	} catch (watchError) {
		throw new Error(`cannot watch plan directory (${watchError instanceof Error ? watchError.message : String(watchError)})`, { cause: watchError });
	}
	const sockets = /* @__PURE__ */ new Set();
	const server = createServer((req, res) => {
		const expected = `127.0.0.1:${boundPort(server)}`;
		if ((req.headers.host ?? "") !== expected) {
			res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
			res.end("Forbidden\n");
			return;
		}
		const origin = req.headers.origin;
		if (typeof origin === "string" && origin !== "" && origin !== `http://${expected}`) {
			res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
			res.end("Forbidden\n");
			return;
		}
		if (req.method !== "GET") {
			res.writeHead(405, {
				Allow: "GET",
				"Content-Type": "text/plain; charset=utf-8"
			});
			res.end("Method Not Allowed\n");
			return;
		}
		if (req.url === "/" || req.url === "/index.html") {
			res.writeHead(200, {
				"Content-Type": "text/html; charset=utf-8",
				"Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff"
			});
			res.end(html);
			return;
		}
		if (req.url === "/events") {
			res.writeHead(200, {
				"Content-Type": "text/event-stream",
				"Cache-Control": "no-cache",
				Connection: "keep-alive",
				"X-Content-Type-Options": "nosniff"
			});
			sendEvent(res, "review", JSON.stringify({
				revision,
				error
			}));
			streams.add(res);
			req.on("close", () => streams.delete(res));
			return;
		}
		if (req.url === "/source") {
			let source;
			try {
				source = readFileSync(planAbs, "utf8");
			} catch {
				res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
				res.end("Source plan unavailable\n");
				return;
			}
			res.writeHead(200, {
				"Content-Type": "text/plain; charset=utf-8",
				"X-Content-Type-Options": "nosniff"
			});
			res.end(source);
			return;
		}
		res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
		res.end("Not Found\n");
	});
	server.on("connection", (socket) => {
		sockets.add(socket);
		socket.on("close", () => sockets.delete(socket));
	});
	watcher.on("error", (watchError) => {
		error = `Watcher failed (${watchError instanceof Error ? watchError.message : String(watchError)})`;
		broadcast();
		closeServer().catch(() => void 0);
	});
	async function closeServer() {
		clearTimeout(debounce);
		debounce = void 0;
		clearInterval(heartbeat);
		heartbeat = void 0;
		try {
			watcher.close();
		} catch {}
		streams.clear();
		await new Promise((resolve) => server.close(() => resolve()));
		for (const socket of sockets) socket.destroy();
		sockets.clear();
	}
	await new Promise((resolve, reject) => {
		server.once("error", reject);
		server.listen(0, "127.0.0.1", () => {
			server.removeListener("error", reject);
			resolve();
		});
	});
	const port = boundPort(server);
	heartbeat = setInterval(() => {
		for (const stream of [...streams]) try {
			stream.write(": heartbeat\n\n");
		} catch {
			streams.delete(stream);
		}
	}, 2e4);
	heartbeat.unref();
	return {
		url: `http://127.0.0.1:${port}/`,
		close: closeServer
	};
}
//#endregion
//#region src/skills/kami-design-site-plan/scripts/sitemap-review.ts
/**
* kami-design-site-plan review command: `export` and `serve` for the
* read-only sitemap review (HTML + FreeMind `.mm`).
*
* Both commands validate the source plan first and never write the plan,
* Git state, or the filesystem beyond the explicit export directory.
*/
var SITEMAP_REVIEW_USAGE = [
	"Usage: sitemap-review.mjs <export|serve|--help> [options]",
	"",
	"Commands:",
	"  export --plan <file> --out <dir>",
	"      Validate the plan and write sitemap.html + sitemap.mm into <dir>.",
	"      <dir> must not exist or must be an empty directory; the write is",
	"      staged and renamed into place so a failed run leaves no partial",
	"      output. --plan and --out are resolved from the current directory.",
	"  serve --plan <file> [--open]",
	"      Serve a live local review on 127.0.0.1 with an OS-assigned port and",
	"      print the URL. Revisiting / revalidates; Server-Sent Events push",
	"      revision changes. --open asks the calling agent to open the printed",
	"      URL in a real browser tab and request a human reaction; this command",
	"      starts no browser on its own.",
	"",
	"Exit codes: 0 success/help, 2 usage, 3 refusal (unsafe output, symlink",
	"escape, non-empty directory), 5 unreadable or invalid plan, 1 runtime failure.",
	""
].join("\n");
/**
* Strict flag scan: each known flag exactly once, `--flag value` form only,
* unknown flags and positionals are usage errors.
*/
function parseOptions(rest, allowed) {
	const seen = /* @__PURE__ */ new Map();
	for (let i = 0; i < rest.length; i++) {
		const arg = rest[i];
		if (allowed.valued.includes(arg)) {
			if (seen.has(arg)) throw new RangeError(`duplicate option: ${arg}`);
			const value = rest[i + 1];
			if (value === void 0 || value.startsWith("-") || value === "") throw new RangeError(`missing value for ${arg}`);
			seen.set(arg, value);
			i++;
		} else if (allowed.boolean.includes(arg)) {
			if (seen.has(arg)) throw new RangeError(`duplicate option: ${arg}`);
			seen.set(arg, true);
		} else throw new RangeError(`unknown option: ${arg}`);
	}
	return seen;
}
function requiredOption(parsed, flag, command) {
	const value = parsed.get(flag);
	if (typeof value !== "string") throw new RangeError(`${command} requires ${flag} <${flag === "--plan" ? "file" : "dir"}>`);
	return value;
}
async function runSitemapReview(argv = process.argv.slice(2)) {
	const [command, ...rest] = argv;
	if (command === void 0 || command === "--help" || command === "-h" || hasFlag(argv, "--help")) {
		console.log(SITEMAP_REVIEW_USAGE);
		return EXIT.OK;
	}
	if (command === "export") {
		let parsed;
		try {
			parsed = parseOptions(rest, {
				valued: ["--plan", "--out"],
				boolean: []
			});
		} catch (error) {
			console.error(error instanceof RangeError ? error.message : String(error));
			return EXIT.USAGE;
		}
		let plan;
		let out;
		try {
			plan = requiredOption(parsed, "--plan", "export");
			out = requiredOption(parsed, "--out", "export");
		} catch (error) {
			console.error(error instanceof RangeError ? error.message : String(error));
			return EXIT.USAGE;
		}
		try {
			const result = exportSitemapReview({
				planPath: fromCwd(plan),
				outDir: fromCwd(out),
				assets: loadSitemapAssets(skillRoot(import.meta.url))
			});
			console.log(`sitemap review exported (revision ${result.planRevision}) -> ${result.htmlPath}, ${result.mmPath}`);
			return EXIT.OK;
		} catch (error) {
			if (error instanceof SitemapReviewError) {
				console.error(error.message);
				return error.code;
			}
			console.error(error instanceof Error ? error.message : String(error));
			return EXIT.GENERIC;
		}
	}
	if (command === "serve") {
		let parsed;
		try {
			parsed = parseOptions(rest, {
				valued: ["--plan"],
				boolean: ["--open"]
			});
		} catch (error) {
			console.error(error instanceof RangeError ? error.message : String(error));
			return EXIT.USAGE;
		}
		let plan;
		try {
			plan = requiredOption(parsed, "--plan", "serve");
		} catch (error) {
			console.error(error instanceof RangeError ? error.message : String(error));
			return EXIT.USAGE;
		}
		const open = parsed.has("--open");
		let server;
		try {
			server = await startSitemapReview({
				planPath: fromCwd(plan),
				assets: loadSitemapAssets(skillRoot(import.meta.url))
			});
		} catch (error) {
			console.error(error instanceof Error ? error.message : String(error));
			return EXIT.VALIDATION;
		}
		console.log(`sitemap review live at ${server.url}`);
		if (open) console.log("Open the printed URL in a real browser tab and request a human reaction to the last-valid revision.");
		const running = new Promise(() => void 0);
		const stop = (code) => {
			server.close().then(() => process.exit(code), () => process.exit(EXIT.GENERIC));
		};
		process.once("SIGINT", () => stop(EXIT.OK));
		process.once("SIGTERM", () => stop(EXIT.OK));
		await running;
		return EXIT.OK;
	}
	console.error(`unknown command: ${command}\n${SITEMAP_REVIEW_USAGE}`);
	return EXIT.USAGE;
}
if (isMainModule(import.meta.url, "sitemap-review.mjs", "sitemap-review.ts")) runSitemapReview().then((code) => {
	process.exitCode = code;
}, (error) => {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = EXIT.GENERIC;
});
//#endregion
export { SITEMAP_REVIEW_USAGE, runSitemapReview };
