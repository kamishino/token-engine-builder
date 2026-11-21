#!/usr/bin/env node
import { createServer } from "node:http";
import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
//#region src/shared/cli-parse.ts
/** A command-line usage mistake; callers map it to exit code 2. */
var UsageError = class extends RangeError {};
function parseFlags(argv, flags, options) {
	const declared = /* @__PURE__ */ new Map();
	for (const spec of flags) declared.set(spec.flag, spec);
	const values = /* @__PURE__ */ new Map();
	const positionals = [];
	for (let index = 0; index < argv.length; index++) {
		const token = argv[index];
		if (!token.startsWith("-")) {
			if (options?.positionals === true) {
				positionals.push(token);
				continue;
			}
			throw new UsageError(`unexpected argument: ${token}`);
		}
		const eq = token.indexOf("=");
		const flag = eq === -1 ? token : token.slice(0, eq);
		const inline = eq === -1 ? void 0 : token.slice(eq + 1);
		const spec = declared.get(flag);
		if (spec === void 0) throw new UsageError(`unknown option: ${token}`);
		if (values.has(flag)) throw new UsageError(`duplicate option: ${flag}`);
		if (spec.arg === void 0) {
			if (inline !== void 0) throw new UsageError(`option ${flag} takes no value`);
			values.set(flag, true);
			continue;
		}
		let value;
		if (inline !== void 0) {
			if (inline === "") throw new UsageError(`missing value for ${flag}`);
			value = inline;
		} else {
			const next = argv[index + 1];
			if (next === void 0 || next.startsWith("-")) {
				if (spec.optionalValue === true) {
					values.set(flag, true);
					continue;
				}
				throw new UsageError(`missing value for ${flag}`);
			}
			index++;
			if (next === "") throw new UsageError(`missing value for ${flag}`);
			value = next;
		}
		if (spec.choices !== void 0 && !spec.choices.includes(value)) throw new UsageError(`${flag} must be one of ${spec.choices.join(", ")}, got ${JSON.stringify(value)}`);
		values.set(flag, value);
	}
	for (const spec of flags) if (spec.required === true && !values.has(spec.flag)) {
		const label = spec.arg === void 0 ? spec.flag : `${spec.flag} ${spec.arg}`;
		throw new UsageError(options?.command === void 0 ? `${label} is required` : `${options.command} requires ${label}`);
	}
	const declaredFlag = (flag) => {
		if (!declared.has(flag)) throw new Error(`flag not declared: ${flag}`);
	};
	return {
		has: (flag) => {
			declaredFlag(flag);
			return values.has(flag);
		},
		get: (flag) => {
			declaredFlag(flag);
			const value = values.get(flag);
			return value === true ? void 0 : value;
		},
		positionals
	};
}
//#endregion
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
//#region src/shared/local-server.ts
/**
* Loopback-only HTTP server lifecycle shared by the bundled preview and
* review servers: one `127.0.0.1` bind, tracked sockets destroyed on close,
* and one signal-handling helper for CLI entries.
*/
/** Loopback-only HTTP server with tracked sockets; not listening until `listen()`. */
function createLocalServer(handler) {
	const server = createServer(handler);
	const sockets = /* @__PURE__ */ new Set();
	server.on("connection", (socket) => {
		sockets.add(socket);
		socket.on("close", () => sockets.delete(socket));
	});
	const boundPort = () => {
		const address = server.address();
		if (address === null || typeof address === "string") return 0;
		return address.port;
	};
	let closed = false;
	const close = async () => {
		if (closed) return;
		closed = true;
		for (const socket of [...sockets]) socket.destroy();
		sockets.clear();
		await new Promise((done) => server.close(() => done()));
	};
	return {
		listen: async (port = 0) => {
			await new Promise((resolveListen, rejectListen) => {
				server.once("error", rejectListen);
				server.listen(port, "127.0.0.1", () => {
					server.removeListener("error", rejectListen);
					resolveListen();
				});
			});
		},
		port: boundPort,
		host: () => `127.0.0.1:${boundPort()}`,
		url: () => `http://127.0.0.1:${boundPort()}/`,
		close
	};
}
/** Close the server on SIGINT/SIGTERM and set `process.exitCode` (EXIT.OK, or EXIT.GENERIC if close rejects). */
function closeOnSignal(server) {
	const stop = (code) => {
		server.close().then(() => {
			process.exitCode = code;
		}, () => {
			process.exitCode = EXIT.GENERIC;
		});
	};
	process.once("SIGINT", () => stop(EXIT.OK));
	process.once("SIGTERM", () => stop(EXIT.OK));
}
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
function templatePath(importMetaUrl, ...segments) {
	const root = skillRoot(importMetaUrl);
	const direct = resolve(root, "templates", ...segments);
	if (existsSync(direct)) return direct;
	const bundleLocal = resolve(root, "kami-design-tokens", "templates", ...segments);
	if (existsSync(bundleLocal)) return bundleLocal;
	const fromShared = resolve(root, "shared", "templates", ...segments);
	if (existsSync(fromShared)) return fromShared;
	const fromParent = resolve(root, "..", "templates", ...segments);
	if (existsSync(fromParent)) return fromParent;
	return direct;
}
/** Resolve a user-supplied path against cwd (outputs/specs are cwd-relative by design). */
function fromCwd(path) {
	return resolve(process.cwd(), path);
}
/**
* True when this module is the process entry point. Compares resolved
* filesystem identity, so a symlinked executable still matches; anything that
* cannot be compared as the same existing file is not the entry.
*/
function isMainModule(importMetaUrl) {
	const entry = process.argv[1];
	if (entry === void 0) return false;
	try {
		return realpathSync(resolve(entry)) === realpathSync(fileURLToPath(importMetaUrl));
	} catch {
		return false;
	}
}
//#endregion
//#region src/skills/kami-design-guide/scripts/lib/errors.ts
/** Error carrying a CLI exit code for the workspace explorer. */
var WorkspaceExplorerError = class extends Error {
	code;
	constructor(code, message, options) {
		super(message, options);
		this.code = code;
	}
};
//#endregion
//#region src/shared/ui.ts
/**
* Node-side loader for the shared Kami presentation resource.
* Reads authored source (`src/shared/templates/kami-ui/` in this checkout,
* installed `templates/kami-ui/` in a published skill) and binds text or
* trusted fragments into templates. No evaluation, loops, conditionals or
* recursive includes.
*/
var VENDOR_FILES = [
	"basecoat.cdn.min.css",
	"basecoat.min.js",
	"sidebar.min.js",
	"tabs.min.js"
];
function readText(abs, what) {
	try {
		return readFileSync(abs, "utf8");
	} catch (error) {
		throw new Error(`shared UI resource missing: ${what} (${abs})`, { cause: error });
	}
}
/** Load the shared Kami presentation resource from an explicit directory. */
function readKamiUiResources(root) {
	const resolved = root ?? templatePath(import.meta.url, "kami-ui");
	const vendorDir = join(resolved, "vendor", "basecoat-1.1.0");
	const vendor = {};
	for (const file of VENDOR_FILES) vendor[file] = readText(join(vendorDir, file), `vendor/${file}`);
	return {
		root: resolved,
		componentsHtml: readText(join(resolved, "components.html"), "components.html"),
		presentationCss: readText(join(resolved, "presentation.css"), "presentation.css"),
		vendorDir,
		vendor
	};
}
//#endregion
//#region src/skills/kami-design-guide/scripts/lib/skill-map.ts
var SKILL_MAP = {
	skills: [
		{
			id: "kami-design-guide",
			title: "Kami Design Guide",
			purpose: "Routes an unclear design request to the owning discipline, or re-orients a returning project from its recorded workspace. It keeps no project state.",
			invocation: "Human-invoked",
			example: "I’m back on the storefront. We confirmed the plan last month — what next?",
			inputs: ["`.kami-design/workspace.md` when it exists, and only the artifacts the request touches", "The recorded plan, prototype record or application paths those artifacts name"],
			outputs: ["A scoped design handoff naming the owning skill, inputs, approvals and return point", "A precise question when the workspace cannot answer"],
			decisions: ["No decision of its own; it never infers approval or ownership"],
			returns: ["The owning skill resumes at its own gate", "The optional workspace explorer displays handoffs and indexed artifacts when explicitly requested"]
		},
		{
			id: "kami-design-site-plan",
			title: "Kami Design Site Plan",
			purpose: "Turns a purpose and the available evidence into a confirmed sitemap, page-type coverage and journeys, or into a separately approved prototype plan for one experiment.",
			invocation: "Model-invoked",
			example: "Which pages does this appointment-booking site need before we design it?",
			inputs: ["Project routes, navigation, content and any supplied reference", "The human’s goals, audience, obligations and confirmed scope"],
			outputs: [
				"Intended-site website plan with one typed structural block",
				"Prototype plan for an experiment whose destinations differ from the intended site",
				"Unapproved amendment proposals and optional sitemap review workspaces and snapshots"
			],
			decisions: ["Structural approval: sitemap, page inventory and journeys are the agreed scope", "A prototype plan is approved for that experiment only; it never widens the intended site"],
			returns: ["Prototype feedback that changes destinations or journeys returns here", "Presentation-only or content-only feedback stays with the prototype"]
		},
		{
			id: "kami-design-prototype",
			title: "Kami Design Prototype",
			purpose: "Builds an independent Design System and Preview so a visual direction, page composition or interaction can be seen and discussed without changing the application.",
			invocation: "Model-invoked",
			example: "Try this dense retail direction on the confirmed catalogue pages.",
			inputs: [
				"A confirmed website plan or prototype plan when the work spans destinations",
				"A supplied visual reference or the human’s design direction",
				"An owned workspace with its recorded direction and audience"
			],
			outputs: [
				"Reusable component and page sources under the prototype’s `src/project/`",
				"Generated local Catalog/Preview output and a recorded experiment/analysis record",
				"Separate generated client exports for static hosting"
			],
			decisions: ["Direction confirmation and style acceptance belong to the human; a mechanics pass is not acceptance", "Adoption into the application is a separate token decision"],
			returns: ["Changed destinations or journeys return to the site planner", "Accepted visual evidence with adoption authorization goes to the token owner"]
		},
		{
			id: "kami-design-tokens",
			title: "Kami Design Tokens",
			purpose: "Inspects, proposes, reviews and applies authored application token changes, then verifies the project-local engine’s audit and compilation.",
			invocation: "Model-invoked",
			example: "Our dark-mode surfaces fail contrast; fix the semantic aliases and compile.",
			inputs: [
				"Authored DTCG token tree at the application’s native paths",
				"The project-local engine and its recorded compiler/output paths",
				"Accepted design evidence when adoption is being considered"
			],
			outputs: ["Reviewed edits to authored token JSON only", "Audited, compiled derived output through the project’s engine"],
			decisions: ["Adoption authorization permits accepted evidence to become application token values", "A passing audit is not design acceptance"],
			returns: ["Missing engine, formatter or compiler prerequisites route to the human-invoked setup skill"]
		},
		{
			id: "kami-design-token-setup",
			title: "Kami Design Token Setup",
			purpose: "Prepares a project with one reviewed project-local token engine and the formatter, linter, optional Sass/Tailwind structure and seed tokens it needs.",
			invocation: "Human-invoked",
			example: "This project has no token build or compiler; set up the prerequisites.",
			inputs: ["Project detection: package manager, styles root, existing compiler and token tree"],
			outputs: ["Project-local engine and `tokens:build` script", "Formatter/linter configuration and, only when approved, token seeds or a Sass starter"],
			decisions: ["The human confirms the install/seed plan before anything is installed"],
			returns: ["Brand work hands off to the token skill once the engine is verified"]
		}
	],
	edges: [
		{
			from: "kami-design-guide",
			to: "kami-design-site-plan",
			label: "Structure unclear",
			kind: "forward"
		},
		{
			from: "kami-design-guide",
			to: "kami-design-prototype",
			label: "Visual exploration or revision",
			kind: "forward"
		},
		{
			from: "kami-design-guide",
			to: "kami-design-tokens",
			label: "Application token work",
			kind: "forward"
		},
		{
			from: "kami-design-guide",
			to: "kami-design-token-setup",
			label: "Human invokes missing prerequisites",
			kind: "forward"
		},
		{
			from: "kami-design-site-plan",
			to: "kami-design-prototype",
			label: "Confirmed bound plan",
			kind: "forward"
		},
		{
			from: "kami-design-prototype",
			to: "kami-design-site-plan",
			label: "Changed destinations or journeys",
			kind: "return"
		},
		{
			from: "kami-design-prototype",
			to: "kami-design-tokens",
			label: "Accepted evidence + adoption authorization",
			kind: "conditional"
		},
		{
			from: "kami-design-tokens",
			to: "kami-design-token-setup",
			label: "Missing application prerequisites — human invokes",
			kind: "return"
		},
		{
			from: "kami-design-token-setup",
			to: "kami-design-tokens",
			label: "Reviewed local engine and native paths",
			kind: "forward"
		}
	]
};
//#endregion
//#region src/shared/design-workspace.ts
/**
* design-workspace — the programmatic definition of the design-workspace
* formats: the hub index's file name, section and table titles, the review
* block markers, and the loose acceptance test every descriptor reader shares.
* The rendered source of truth is src/shared/templates/design-workspace/;
* site-plan writes, the guide reads, both spell the format from here.
*/
/** File name of the hub index inside a design workspace. */
var WORKSPACE_INDEX_NAME = "workspace.md";
/** `##` section titles of the hub index template, in template order. */
var WORKSPACE_SECTIONS = {
	applicationTarget: "Application target",
	structuralPlan: "Structural plan",
	prototypes: "Prototypes",
	handoffs: "Handoffs",
	archive: "Archive",
	reviews: "Reviews",
	rules: "Rules"
};
/** Bullet labels of the Application target section, in template order, with the role each one records. */
var APPLICATION_TARGET_FIELDS = [
	{
		label: "Status",
		role: "status",
		kind: "text"
	},
	{
		label: "Authored token root",
		role: "token-root",
		kind: "path"
	},
	{
		label: "Token engine",
		role: "token-engine",
		kind: "path"
	},
	{
		label: "Build command",
		role: "build-command",
		kind: "text"
	},
	{
		label: "Derived outputs",
		role: "derived-outputs",
		kind: "path"
	},
	{
		label: "Styles root",
		role: "styles-root",
		kind: "path"
	},
	{
		label: "Bootstrap recipe (optional)",
		role: "bootstrap-recipe",
		kind: "path"
	}
];
/** Column titles of the Prototypes table. */
var PROTOTYPE_COLUMNS = [
	"Name",
	"Source",
	"Record",
	"Bound plan",
	"Status"
];
/** Column titles of the Handoffs table. */
var HANDOFF_COLUMNS = [
	"Handoff",
	"From",
	"To",
	"Outcome"
];
/** Review name when the line carries a review block start marker. */
function reviewBlockStart(line) {
	return /<!--\s*sitemap-review:([A-Za-z0-9_-]+):start\s*-->/.exec(line)?.[1];
}
/** True when the line carries a review block end marker. */
function isReviewBlockEnd(line) {
	return /<!--\s*sitemap-review:[A-Za-z0-9_-]+:end\s*-->/.test(line);
}
/** File name, kind and schema version of a review root descriptor. */
var REVIEW_DESCRIPTOR_NAME = "review.json";
/** The descriptor's links when `value` is a review descriptor of the supported kind and version, else undefined. */
function reviewDescriptorLinks(value) {
	if (value === null || typeof value !== "object" || Array.isArray(value)) return void 0;
	const record = value;
	if (record["kind"] !== "sitemap-review-workspace" || record["schemaVersion"] !== 1 || typeof record["planPath"] !== "string" || typeof record["workspacePath"] !== "string" || record["planPath"] === "" || record["workspacePath"] === "") return;
	return {
		planPath: record["planPath"],
		workspacePath: record["workspacePath"]
	};
}
//#endregion
//#region src/shared/naming.ts
/** Lowercase kebab-case identifier: a-z, 0-9, single hyphens between segments. */
var KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
//#endregion
//#region src/shared/website-plan.ts
/**
* Website plan: the single source of structural facts for a multi-page prototype.
*
* The reviewed Markdown document keeps its narrative and exactly one fenced
* `json` block. This module extracts and validates that block at build time so
* the browser never parses prose or re-declares page structure by hand.
*/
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
	if (!KEBAB_CASE.test(entry.id)) fail(`${where} id "${entry.id}" must be kebab-case (a-z, 0-9, hyphen)`);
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
	if (!KEBAB_CASE.test(entry.id)) fail(`${where} id "${entry.id}" must be kebab-case (a-z, 0-9, hyphen)`);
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
//#region src/skills/kami-design-guide/scripts/lib/workspace-observation.ts
/**
* Read-only observation of a Kami Design workspace.
*
* Reads `<hub>/workspace.md` plus only the metadata files it links inside the
* hub: plan structural revisions and a review descriptor projection. It never
* writes, executes skills, watches files, or treats recorded text as approval.
*/
var MAX_TEXT_BYTES = 1048576;
var RECORD_FIELD_NAMES = /* @__PURE__ */ new Set([
	"bound plan",
	"baseline",
	"scope",
	"prototype",
	"structural plan",
	"status",
	"structural approval",
	"style acceptance",
	"application adoption",
	"export path"
]);
var APPLICATION_ROLE_OWNERS = {
	"token-root": "kami-design-tokens",
	"derived-outputs": "kami-design-tokens",
	"token-engine": "kami-design-token-setup",
	"bootstrap-recipe": "kami-design-token-setup",
	"styles-root": "kami-design-token-setup"
};
var APPLICATION_ROLES = {
	...Object.fromEntries(APPLICATION_TARGET_FIELDS.filter((field) => field.role in APPLICATION_ROLE_OWNERS && field.role !== "bootstrap-recipe").map((field) => [normalizeHeader(field.label), {
		role: field.role,
		owner: APPLICATION_ROLE_OWNERS[field.role]
	}])),
	"managed token tree": {
		role: "token-root",
		owner: "kami-design-tokens"
	},
	"production outputs": {
		role: "derived-outputs",
		owner: "kami-design-tokens"
	},
	"compiler of record": {
		role: "token-engine",
		owner: "kami-design-token-setup"
	},
	"bootstrap recipe": {
		role: "bootstrap-recipe",
		owner: "kami-design-token-setup"
	},
	"recorded token contract": {
		role: "token-contract",
		owner: "kami-design-tokens"
	}
};
function fail(code, message) {
	throw new WorkspaceExplorerError(code, message);
}
function splitRow(line) {
	const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
	const cells = [];
	let current = "";
	for (let index = 0; index < trimmed.length; index++) {
		const char = trimmed[index];
		if (char === "\\" && trimmed[index + 1] === "|") {
			current += "|";
			index++;
			continue;
		}
		if (char === "|") {
			cells.push(current.trim());
			current = "";
			continue;
		}
		current += char;
	}
	cells.push(current.trim());
	return cells;
}
function isSeparatorRow(line) {
	const cells = splitRow(line);
	return cells.length > 0 && cells.every((cell) => /^:?-+:?$/.test(cell));
}
function normalizeHeader(value) {
	return value.replace(/`/g, "").trim().toLowerCase();
}
function columnIndex(headers, ...names) {
	for (const name of names) {
		const index = headers.indexOf(name);
		if (index !== -1) return index;
	}
	return -1;
}
function cellAt(row, index) {
	return index === -1 ? "" : row.cells[index] ?? "";
}
function stripInlineMarkup(value) {
	return value.replace(/`/g, "").trim();
}
function collectLinks(line, lineNumber) {
	const links = [];
	for (const match of line.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
		const text = match[1];
		const target = match[2];
		if (text === void 0 || target === void 0) continue;
		const prefix = line.slice(0, match.index).replace(/^\s*[-*]\s*/, "").replace(/:\s*$/, "").trim();
		links.push({
			label: prefix === "" ? text : prefix,
			target,
			line: lineNumber
		});
	}
	return links;
}
function parseIndex(workspacePath, text) {
	const parsed = {
		workspacePath,
		shape: "unknown",
		application: [],
		primaryPlan: null,
		additionalBriefs: null,
		planTable: [],
		prototypes: [],
		handoffs: [],
		reviewBlocks: [],
		archive: null,
		warnings: []
	};
	const lines = text.split(/\r?\n/);
	let section = "";
	let fence = false;
	let block = null;
	for (let i = 0; i < lines.length; i++) {
		const raw = lines[i] ?? "";
		const lineNumber = i + 1;
		if (/^\s*(```|~~~)/.test(raw)) {
			fence = !fence;
			continue;
		}
		if (fence) continue;
		const markerStart = reviewBlockStart(raw);
		if (markerStart !== void 0) {
			block = {
				name: markerStart,
				links: []
			};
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
			section = (heading[2] ?? "").trim().toLowerCase();
			continue;
		}
		if (section === normalizeHeader(WORKSPACE_SECTIONS.applicationTarget)) {
			const entry = /^\s*[-*]\s+(.+)$/.exec(raw)?.[1];
			if (entry !== void 0 && (entry.includes(":") || entry.includes("—"))) {
				const separator = entry.includes(":") ? entry.indexOf(":") : entry.indexOf("—");
				const name = entry.slice(0, separator).replace(/\*\*/g, "").trim();
				const value = entry.slice(separator + 1).trim();
				parsed.application.push({
					name,
					value,
					line: lineNumber
				});
			}
			continue;
		}
		if (section === normalizeHeader(WORKSPACE_SECTIONS.structuralPlan)) {
			const entry = /^\s*[-*]\s+(.+)$/.exec(raw)?.[1];
			if (entry !== void 0 && entry.includes(":")) {
				const separator = entry.indexOf(":");
				const name = entry.slice(0, separator).replace(/\*\*/g, "").trim().toLowerCase();
				const value = entry.slice(separator + 1).trim();
				if (name === "primary plan") parsed.primaryPlan = {
					value,
					line: lineNumber
				};
				if (name === "additional briefs") parsed.additionalBriefs = {
					value,
					line: lineNumber
				};
			}
			continue;
		}
		if (section === normalizeHeader(WORKSPACE_SECTIONS.archive) && parsed.archive === null) {
			const code = /`([^`]+)`/.exec(raw);
			if (code?.[1] !== void 0) parsed.archive = code[1];
			continue;
		}
		if (raw.includes("|") && isSeparatorRow(lines[i + 1] ?? "")) {
			const headers = splitRow(raw).map(normalizeHeader);
			const rows = [];
			let cursor = i + 2;
			while (cursor < lines.length && (lines[cursor] ?? "").includes("|")) {
				rows.push({
					cells: splitRow(lines[cursor] ?? ""),
					line: cursor + 1
				});
				cursor++;
			}
			if (section === "structural plans") {
				const plan = columnIndex(headers, "plan");
				const scope = columnIndex(headers, "scope");
				const status = columnIndex(headers, "status");
				if (plan === -1) parsed.warnings.push({
					path: WORKSPACE_INDEX_NAME,
					line: lineNumber,
					message: "Structural plans table has no Plan column; its rows are ignored."
				});
				for (const row of rows) parsed.planTable.push({
					plan: stripInlineMarkup(cellAt(row, plan)),
					scope: cellAt(row, scope).trim(),
					status: stripInlineMarkup(cellAt(row, status)),
					line: row.line
				});
			} else if (section === normalizeHeader(WORKSPACE_SECTIONS.prototypes)) {
				const name = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[0]));
				const source = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[1]));
				const record = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[2]));
				const bound = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[3]));
				const status = columnIndex(headers, normalizeHeader(PROTOTYPE_COLUMNS[4]));
				if (source === -1) parsed.warnings.push({
					path: WORKSPACE_INDEX_NAME,
					line: lineNumber,
					message: "Prototypes table has no Source column; its rows are ignored."
				});
				for (const row of rows) parsed.prototypes.push({
					name: stripInlineMarkup(cellAt(row, name)),
					source: stripInlineMarkup(cellAt(row, source)),
					record: stripInlineMarkup(cellAt(row, record)),
					boundPlan: stripInlineMarkup(cellAt(row, bound)),
					status: stripInlineMarkup(cellAt(row, status)),
					line: row.line
				});
			} else if (section === normalizeHeader(WORKSPACE_SECTIONS.handoffs)) {
				const path = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[0]), "path");
				const from = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[1]));
				const to = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[2]));
				const outcome = columnIndex(headers, normalizeHeader(HANDOFF_COLUMNS[3]));
				for (const row of rows) parsed.handoffs.push({
					path: stripInlineMarkup(cellAt(row, path)),
					from: stripInlineMarkup(cellAt(row, from)),
					to: stripInlineMarkup(cellAt(row, to)),
					outcome: stripInlineMarkup(cellAt(row, outcome)),
					line: row.line
				});
			}
			i = cursor - 1;
		}
	}
	parsed.shape = parsed.planTable.length > 0 && parsed.primaryPlan !== null ? "mixed" : parsed.planTable.length > 0 ? "legacy" : parsed.primaryPlan !== null ? "current" : "unknown";
	return parsed;
}
function isPlaceholder(value) {
	const trimmed = value.trim();
	if (trimmed === "") return "empty";
	if (/^(none|n\/a|not configured|not set|\u2014|-)$/i.test(trimmed)) return "not configured";
	if (/^(&lt;|<)[^>]*(&gt;|>)$/.test(trimmed) || /&lt;|&gt;/.test(trimmed)) return "placeholder";
	if (/[*]/.test(trimmed)) return "wildcard";
	if (trimmed.startsWith("~")) return "home-relative path is unsupported";
	return null;
}
function hasUriScheme(value) {
	if (/^[A-Za-z]:[\\/]/.test(value)) return false;
	return /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value);
}
function scopeOf(target, hub, projectRoot) {
	const normalized = target.toLowerCase();
	const hubPrefix = `${hub.toLowerCase()}${sep}`;
	if (normalized === hub.toLowerCase() || normalized.startsWith(hubPrefix)) return "hub";
	const projectPrefix = `${projectRoot.toLowerCase()}${sep}`;
	if (normalized === projectRoot.toLowerCase() || normalized.startsWith(projectPrefix)) return "outside-hub";
	return "outside-project";
}
function resolveTarget(raw, baseDir, hub, projectRoot, mode) {
	const placeholder = isPlaceholder(raw);
	if (placeholder !== null) return {
		path: null,
		convention: "none",
		scope: "none",
		reason: placeholder
	};
	const value = stripInlineMarkup(raw);
	if (hasUriScheme(value)) return {
		path: null,
		convention: "uri",
		scope: "none",
		reason: "not a filesystem path"
	};
	let target;
	let convention;
	if (isAbsolute(value)) {
		target = resolve(value);
		convention = "absolute";
	} else if (value.startsWith(`${basename(hub)}/`) || value.startsWith(`${basename(hub)}\\`)) {
		target = resolve(projectRoot, value);
		convention = "project-root-relative";
	} else if (mode === "record") {
		target = resolve(baseDir, value);
		convention = "record-relative";
	} else {
		target = resolve(hub, value);
		convention = "hub-relative";
	}
	return {
		path: target,
		convention,
		scope: scopeOf(target, hub, projectRoot),
		reason: null
	};
}
function lstatKind(path) {
	let stats;
	try {
		stats = lstatSync(path);
	} catch (error) {
		return {
			existence: error.code === "ENOENT" ? "missing" : "unreadable",
			directory: false
		};
	}
	if (stats.isSymbolicLink()) return {
		existence: "unreadable",
		directory: false
	};
	return {
		existence: "present",
		directory: stats.isDirectory()
	};
}
function readHubText(path, hub) {
	let stats;
	try {
		stats = lstatSync(path);
	} catch {
		return null;
	}
	if (stats.isSymbolicLink() || !stats.isFile()) return null;
	if (stats.size > MAX_TEXT_BYTES) return null;
	if (scopeOf(path, hub, dirname(hub)) !== "hub") return null;
	try {
		return readFileSync(path, "utf8");
	} catch {
		return null;
	}
}
function relativeToHub(path, hub) {
	return path.startsWith(`${hub}${sep}`) ? path.slice(hub.length + 1).split(sep).join("/") : path;
}
function artifactId(kind, key) {
	const slug = key.replace(/\\/g, "/").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
	return `${kind}:${slug === "" ? "root" : slug}`;
}
function recordFields(filePath, hub) {
	const text = readHubText(filePath, hub);
	if (text === null) return [];
	const fields = [];
	const lines = text.split(/\r?\n/);
	let fence = false;
	for (let index = 0; index < lines.length; index++) {
		const line = lines[index] ?? "";
		if (/^\s*(```|~~~)/.test(line)) {
			fence = !fence;
			continue;
		}
		if (fence) continue;
		const match = /^\s*[-*]\s*(?:\*\*)?([A-Za-z][A-Za-z ]*?)(?:\*\*)?:\s*(.+?)\s*$/.exec(line);
		if (match === null) continue;
		const name = (match[1] ?? "").trim();
		const value = (match[2] ?? "").trim();
		if (!RECORD_FIELD_NAMES.has(name.toLowerCase())) continue;
		fields.push({
			name,
			value,
			source: {
				path: relativeToHub(filePath, hub),
				line: index + 1,
				field: name
			}
		});
	}
	return fields;
}
function planRevisionFor(filePath, hub, warnings) {
	const text = readHubText(filePath, hub);
	if (text === null) return null;
	try {
		return websitePlanMetadata(parseWebsitePlan(text, relativeToHub(filePath, hub))).planRevision;
	} catch (error) {
		warnings.push({
			path: relativeToHub(filePath, hub),
			line: null,
			message: `Plan revision unavailable (${error instanceof Error ? error.message : String(error)})`
		});
		return null;
	}
}
function readReviewProjection(reviewDir, hub, warnings) {
	const descriptorPath = join(reviewDir, REVIEW_DESCRIPTOR_NAME);
	const text = readHubText(descriptorPath, hub);
	if (text === null) return null;
	let parsed;
	try {
		parsed = JSON.parse(text);
	} catch {
		warnings.push({
			path: relativeToHub(descriptorPath, hub),
			line: null,
			message: "Review descriptor is not valid JSON; its links are not observed."
		});
		return null;
	}
	const links = reviewDescriptorLinks(parsed);
	if (links === void 0) {
		warnings.push({
			path: relativeToHub(descriptorPath, hub),
			line: null,
			message: "Review descriptor is not a sitemap review workspace; its links are not observed."
		});
		return null;
	}
	return {
		planPath: links.planPath,
		workspacePath: links.workspacePath
	};
}
function readWorkspaceObservation(workspacePath) {
	const hub = resolve(workspacePath);
	let hubStats;
	try {
		hubStats = lstatSync(hub);
	} catch (error) {
		fail(EXIT.VALIDATION, `workspace hub is unreadable: ${hub} (${String(error)})`);
	}
	if (hubStats.isSymbolicLink() || !hubStats.isDirectory()) fail(EXIT.REFUSAL, `workspace hub must be a real directory, not a symlink or file: ${hub}`);
	const projectRoot = dirname(hub);
	const indexAbs = join(hub, WORKSPACE_INDEX_NAME);
	let indexStats;
	try {
		indexStats = lstatSync(indexAbs);
	} catch {
		fail(EXIT.VALIDATION, `workspace index is missing: ${indexAbs}`);
	}
	if (indexStats.isSymbolicLink()) fail(EXIT.REFUSAL, `workspace index must not be a symlink: ${indexAbs}`);
	if (!indexStats.isFile()) fail(EXIT.VALIDATION, `workspace index is not a file: ${indexAbs}`);
	if (indexStats.size > MAX_TEXT_BYTES) fail(EXIT.VALIDATION, `workspace index exceeds ${MAX_TEXT_BYTES} bytes: ${indexAbs}`);
	let indexText;
	try {
		indexText = readFileSync(indexAbs, "utf8");
	} catch (error) {
		fail(EXIT.VALIDATION, `workspace index is unreadable: ${indexAbs} (${String(error)})`);
	}
	const parsed = parseIndex(WORKSPACE_INDEX_NAME, indexText);
	const warnings = [...parsed.warnings];
	const artifacts = [];
	const relations = [];
	const seen = /* @__PURE__ */ new Set();
	const addArtifact = (artifact) => {
		if (seen.has(artifact.id)) return false;
		seen.add(artifact.id);
		artifacts.push(artifact);
		return true;
	};
	const observe = (target) => {
		if (target.path === null) return {
			existence: "unresolved",
			directory: false
		};
		if (target.scope === "outside-hub" || target.scope === "outside-project") return {
			existence: "external",
			directory: false
		};
		return lstatKind(target.path);
	};
	const indexArtifact = {
		id: artifactId("index", WORKSPACE_INDEX_NAME),
		kind: "index",
		owner: "unassigned",
		label: "Workspace index",
		recordedPath: WORKSPACE_INDEX_NAME,
		resolvedPath: indexAbs,
		existence: "present",
		recordedStatus: null,
		recordedFields: [],
		source: {
			path: WORKSPACE_INDEX_NAME,
			line: 1,
			field: "title"
		},
		planRevision: null
	};
	addArtifact(indexArtifact);
	const indexRelation = (to, source, kind = "indexed-by") => {
		relations.push({
			from: indexArtifact.id,
			to: to.id,
			kind,
			source
		});
	};
	const addPathArtifact = (input) => {
		const target = resolveTarget(input.raw, input.baseDir, hub, projectRoot, input.mode);
		if (target.path === null) return null;
		const state = observe(target);
		if (state.existence === "unreadable") warnings.push({
			path: input.source.path,
			line: input.source.line,
			message: `Linked path is not readable as a regular file or directory: ${input.raw}`
		});
		const artifact = {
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
			planRevision: input.planRevision ?? null
		};
		if (!addArtifact(artifact)) return null;
		indexRelation(artifact, input.source);
		return artifact;
	};
	const applicationFields = [];
	for (const entry of parsed.application) {
		const source = {
			path: WORKSPACE_INDEX_NAME,
			line: entry.line,
			field: entry.name
		};
		const field = {
			name: entry.name,
			value: entry.value,
			source
		};
		applicationFields.push(field);
		const mapping = APPLICATION_ROLES[entry.name.toLowerCase()];
		if (mapping === void 0) continue;
		const raw = entry.value;
		const text = stripInlineMarkup(raw);
		const note = text.indexOf(" (");
		const target = resolveTarget(note === -1 ? text : text.slice(0, note), hub, hub, projectRoot, "index");
		if (target.path === null) continue;
		const state = target.scope === "hub" ? lstatKind(target.path) : {
			existence: "external",
			directory: false
		};
		addArtifact({
			id: artifactId("application-path", `${mapping.role}:${target.path}`),
			kind: "application-path",
			owner: mapping.owner,
			label: `${mapping.role} · ${entry.name}`,
			recordedPath: raw,
			resolvedPath: target.path,
			existence: state.existence,
			recordedStatus: null,
			recordedFields: [field],
			source,
			planRevision: null
		});
	}
	const planArtifacts = [];
	const addPlan = (raw, line, scopeText, status, field) => {
		const source = {
			path: WORKSPACE_INDEX_NAME,
			line,
			field
		};
		const target = resolveTarget(raw, hub, hub, projectRoot, "index");
		if (target.path === null) return;
		const state = observe(target);
		const revision = target.scope === "hub" ? planRevisionFor(target.path, hub, warnings) : null;
		const fields = target.scope === "hub" ? recordFields(target.path, hub) : [];
		if (scopeText !== "") fields.push({
			name: "Scope",
			value: stripInlineMarkup(scopeText),
			source: {
				path: WORKSPACE_INDEX_NAME,
				line,
				field: "Scope"
			}
		});
		const artifact = {
			id: artifactId("plan", target.path),
			kind: "plan",
			owner: "kami-design-site-plan",
			label: raw.split("/").pop()?.replace(/\.md$/, "") ?? "plan",
			recordedPath: raw,
			resolvedPath: target.path,
			existence: state.existence,
			recordedStatus: status === "" ? null : status,
			recordedFields: fields,
			source,
			planRevision: revision
		};
		if (!addArtifact(artifact)) return;
		indexRelation(artifact, source);
		planArtifacts.push({
			artifact,
			scope: scopeText
		});
	};
	if (parsed.primaryPlan !== null) addPlan(parsed.primaryPlan.value, parsed.primaryPlan.line, "", "", "Primary plan");
	if (parsed.additionalBriefs !== null) for (const value of parsed.additionalBriefs.value.split(",").map((item) => item.trim())) {
		if (value === "") continue;
		addPlan(value, parsed.additionalBriefs.line, "", "", "Additional briefs");
	}
	for (const row of parsed.planTable) {
		if (row.plan === "") continue;
		addPlan(row.plan, row.line, row.scope, row.status, "Plan");
	}
	const prototypeSources = [];
	for (const row of parsed.prototypes) {
		if (row.source === "") continue;
		const sourceRef = {
			path: WORKSPACE_INDEX_NAME,
			line: row.line,
			field: "Source"
		};
		const sourceTarget = resolveTarget(row.source, hub, hub, projectRoot, "index");
		if (sourceTarget.path === null) continue;
		const sourceState = observe(sourceTarget);
		const sourceArtifact = {
			id: artifactId("prototype-source", sourceTarget.path),
			kind: "prototype-source",
			owner: "kami-design-prototype",
			label: row.name === "" ? row.source : row.name,
			recordedPath: row.source,
			resolvedPath: sourceTarget.path,
			existence: sourceState.existence,
			recordedStatus: row.status === "" ? null : row.status,
			recordedFields: [],
			source: sourceRef,
			planRevision: null
		};
		if (addArtifact(sourceArtifact)) {
			indexRelation(sourceArtifact, sourceRef);
			prototypeSources.push(sourceArtifact);
		}
		if (row.record !== "") {
			const recordArtifact = addPathArtifact({
				kind: "prototype-record",
				owner: "kami-design-prototype",
				label: `${sourceArtifact.label} record`,
				raw: row.record,
				baseDir: hub,
				mode: "index",
				source: {
					path: WORKSPACE_INDEX_NAME,
					line: row.line,
					field: "Record"
				},
				recordedFields: []
			});
			if (recordArtifact !== null && recordArtifact.resolvedPath !== null) {
				const fields = recordFields(recordArtifact.resolvedPath, hub);
				recordArtifact.recordedFields = fields;
				const recordBound = fields.find((field) => field.name.toLowerCase() === "bound plan");
				if (recordBound !== void 0) {
					const boundTarget = resolveTarget(recordBound.value, dirname(recordArtifact.resolvedPath), hub, projectRoot, "record");
					if (boundTarget.path !== null) {
						const boundArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === boundTarget.path);
						if (boundArtifact !== void 0) relations.push({
							from: boundArtifact.artifact.id,
							to: sourceArtifact.id,
							kind: "bound-plan",
							source: recordBound.source
						});
						else warnings.push({
							path: recordBound.source.path,
							line: recordBound.source.line,
							message: "Recorded Bound plan is not the indexed plan for this workspace; binding not shown."
						});
					}
				}
				relations.push({
					from: recordArtifact.id,
					to: sourceArtifact.id,
					kind: "record-for",
					source: recordArtifact.source
				});
			}
		}
		if (row.boundPlan !== "") {
			const boundTarget = resolveTarget(row.boundPlan, hub, hub, projectRoot, "index");
			if (boundTarget.path !== null) {
				const boundArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === boundTarget.path);
				if (boundArtifact !== void 0) relations.push({
					from: boundArtifact.artifact.id,
					to: sourceArtifact.id,
					kind: "bound-plan",
					source: {
						path: WORKSPACE_INDEX_NAME,
						line: row.line,
						field: "Bound plan"
					}
				});
				else warnings.push({
					path: WORKSPACE_INDEX_NAME,
					line: row.line,
					message: `Bound plan is not an indexed plan: ${row.boundPlan}`
				});
			}
		}
		if (sourceTarget.path !== null && basename(sourceTarget.path) === "src") {
			const prototypeRoot = dirname(sourceTarget.path);
			for (const [kind, suffix, label] of [[
				"prototype-output",
				"public",
				"Generated local output"
			], [
				"client-exports",
				"exports",
				"Client exports"
			]]) {
				const candidate = join(prototypeRoot, suffix);
				const state = lstatKind(candidate);
				if (state.existence !== "present" || !state.directory) continue;
				const derived = {
					id: artifactId(kind, candidate),
					kind,
					owner: "kami-design-prototype",
					label: `${sourceArtifact.label} · ${label}`,
					recordedPath: `${row.source.replace(/\/$/, "")}/${suffix}`,
					resolvedPath: candidate,
					existence: "present",
					recordedStatus: null,
					recordedFields: [],
					source: {
						path: WORKSPACE_INDEX_NAME,
						line: row.line,
						field: "Source"
					},
					planRevision: null
				};
				if (addArtifact(derived)) {
					indexRelation(derived, derived.source);
					relations.push({
						from: derived.id,
						to: sourceArtifact.id,
						kind: "derived-output",
						source: derived.source
					});
				}
			}
		}
	}
	for (const entry of planArtifacts) {
		if (entry.scope === "") continue;
		for (const token of entry.scope.match(/`([^`]+)`/g) ?? []) {
			const target = resolveTarget(token.replace(/`/g, ""), hub, hub, projectRoot, "index");
			if (target.path === null) continue;
			const source = prototypeSources.find((prototypeSource) => {
				if (prototypeSource.resolvedPath === null) return false;
				return prototypeSource.resolvedPath === target.path || dirname(prototypeSource.resolvedPath) === target.path;
			});
			if (source === void 0) continue;
			relations.push({
				from: entry.artifact.id,
				to: source.id,
				kind: "associated-plan",
				source: entry.artifact.source
			});
		}
	}
	for (const row of parsed.handoffs) {
		if (row.path === "") continue;
		addPathArtifact({
			kind: "handoff",
			owner: "unassigned",
			label: row.to === "" ? "Design handoff" : `Handoff → ${row.to}`,
			raw: row.path,
			baseDir: hub,
			mode: "index",
			source: {
				path: WORKSPACE_INDEX_NAME,
				line: row.line,
				field: "Handoff"
			},
			recordedStatus: row.outcome === "" ? null : row.outcome,
			recordedFields: [
				{
					name: "From",
					value: row.from,
					source: {
						path: WORKSPACE_INDEX_NAME,
						line: row.line,
						field: "From"
					}
				},
				{
					name: "To",
					value: row.to,
					source: {
						path: WORKSPACE_INDEX_NAME,
						line: row.line,
						field: "To"
					}
				},
				{
					name: "Outcome",
					value: row.outcome,
					source: {
						path: WORKSPACE_INDEX_NAME,
						line: row.line,
						field: "Outcome"
					}
				}
			]
		});
	}
	for (const block of parsed.reviewBlocks) {
		const planLink = block.links.find((link) => /^plan$/i.test(link.label));
		const reviewLink = block.links.find((link) => /^review$/i.test(link.label));
		const publicLink = block.links.find((link) => /^public/i.test(link.label));
		const snapshotLinks = block.links.filter((link) => /^snapshot/i.test(link.label));
		for (const link of block.links) {
			const raw = link.target;
			const target = resolveTarget(raw, hub, hub, projectRoot, "index");
			if (target.path === null) continue;
			let kind = "review-workspace";
			let label = `Review · ${block.name}`;
			if (link === planLink) {
				kind = "plan";
				label = `Review plan · ${block.name}`;
			} else if (link === publicLink) {
				kind = "review-output";
				label = `Review output · ${block.name}`;
			} else if (snapshotLinks.includes(link)) {
				kind = "review-snapshot";
				label = `Review snapshot · ${block.name}`;
			}
			const state = target.scope === "hub" ? lstatKind(target.path) : {
				existence: "external",
				directory: false
			};
			const artifact = {
				id: artifactId(kind, target.path),
				kind,
				owner: "kami-design-site-plan",
				label,
				recordedPath: raw,
				resolvedPath: target.path,
				existence: state.existence,
				recordedStatus: null,
				recordedFields: [],
				source: {
					path: WORKSPACE_INDEX_NAME,
					line: link.line,
					field: `sitemap-review:${block.name}`
				},
				planRevision: null
			};
			if (!addArtifact(artifact)) continue;
			indexRelation(artifact, artifact.source);
			if (kind === "review-workspace" && planLink !== void 0) {
				const planTarget = resolveTarget(planLink.target, hub, hub, projectRoot, "index");
				if (planTarget.path !== null) {
					const planArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === planTarget.path);
					if (planArtifact !== void 0) relations.push({
						from: artifact.id,
						to: planArtifact.artifact.id,
						kind: "review-of",
						source: artifact.source
					});
				}
			}
		}
		if (reviewLink !== void 0) {
			const reviewTarget = resolveTarget(reviewLink.target, hub, hub, projectRoot, "index");
			if (reviewTarget.path !== null && reviewTarget.scope === "hub") {
				const projection = readReviewProjection(reviewTarget.path, hub, warnings);
				if (projection !== null) {
					const reviewArtifact = artifacts.find((artifact) => artifact.kind === "review-workspace" && artifact.resolvedPath === reviewTarget.path);
					if (reviewArtifact !== void 0) {
						reviewArtifact.recordedFields = [{
							name: "review.json planPath",
							value: projection.planPath,
							source: {
								path: relativeToHub(join(reviewTarget.path, REVIEW_DESCRIPTOR_NAME), hub),
								line: 1,
								field: "planPath"
							}
						}, {
							name: "review.json workspacePath",
							value: projection.workspacePath,
							source: {
								path: relativeToHub(join(reviewTarget.path, REVIEW_DESCRIPTOR_NAME), hub),
								line: 1,
								field: "workspacePath"
							}
						}];
						const descriptorPlan = resolve(reviewTarget.path, projection.planPath);
						const planArtifact = planArtifacts.find((entry) => entry.artifact.resolvedPath === descriptorPlan);
						if (planArtifact !== void 0) relations.push({
							from: reviewArtifact.id,
							to: planArtifact.artifact.id,
							kind: "review-of",
							source: reviewArtifact.recordedFields[0]?.source ?? reviewArtifact.source
						});
						else warnings.push({
							path: relativeToHub(join(reviewTarget.path, REVIEW_DESCRIPTOR_NAME), hub),
							line: null,
							message: "Review descriptor names a plan that is not indexed here."
						});
					}
				}
			}
		}
	}
	if (parsed.archive !== null) addPathArtifact({
		kind: "archive",
		owner: "unassigned",
		label: "Inactive history",
		raw: parsed.archive,
		baseDir: hub,
		mode: "index",
		source: {
			path: WORKSPACE_INDEX_NAME,
			line: 1,
			field: "Archive"
		}
	});
	const uniqueRelations = [];
	const relationKeys = /* @__PURE__ */ new Set();
	for (const relation of relations) {
		const key = `${relation.from}>${relation.to}:${relation.kind}`;
		if (relationKeys.has(key)) continue;
		relationKeys.add(key);
		uniqueRelations.push(relation);
	}
	return {
		workspacePath: hub,
		observedAt: (/* @__PURE__ */ new Date()).toISOString(),
		artifacts,
		relations: uniqueRelations,
		applicationFields,
		warnings
	};
}
//#endregion
//#region src/skills/kami-design-guide/scripts/lib/workspace-server.ts
/**
* Read-only HTTP surface for the workspace explorer.
*
* Serves packaged shell/style/script buffers and JSON observations of a fixed
* workspace hub. It never serves artifact bodies, writes, watches files or
* executes a skill.
*/
var ASSET_DIR = ["assets", "workspace-explorer"];
var SECURITY_HEADERS = {
	"Cache-Control": "no-store",
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "DENY",
	"Referrer-Policy": "no-referrer",
	"X-Robots-Tag": "noindex, nofollow",
	"Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
function readAsset(skillRoot, ...segments) {
	const path = join(skillRoot, ...ASSET_DIR, ...segments);
	try {
		return readFileSync(path);
	} catch (error) {
		throw new WorkspaceExplorerError(EXIT.GENERIC, `workspace explorer asset missing: ${path} (${error instanceof Error ? error.message : String(error)})`);
	}
}
async function startWorkspaceExplorer(options) {
	const workspace = resolve(options.workspace);
	const skillRoot = resolve(options.skillRoot);
	readWorkspaceObservation(workspace);
	let ui;
	try {
		ui = readKamiUiResources(join(skillRoot, "templates", "kami-ui"));
	} catch (error) {
		throw new WorkspaceExplorerError(EXIT.GENERIC, `shared UI resource missing for the workspace explorer: ${error instanceof Error ? error.message : String(error)}`);
	}
	const shell = {
		body: readAsset(skillRoot, "index.html"),
		type: "text/html; charset=utf-8"
	};
	const scripts = {
		body: readAsset(skillRoot, "explorer.js"),
		type: "text/javascript; charset=utf-8"
	};
	const styles = {
		body: readAsset(skillRoot, "explorer.css"),
		type: "text/css; charset=utf-8"
	};
	const basecoat = {
		body: Buffer.from(ui.vendor["basecoat.cdn.min.css"] ?? "", "utf8"),
		type: "text/css; charset=utf-8"
	};
	const presentation = {
		body: Buffer.from(ui.presentationCss, "utf8"),
		type: "text/css; charset=utf-8"
	};
	const model = {
		body: Buffer.from(JSON.stringify(SKILL_MAP), "utf8"),
		type: "application/json; charset=utf-8"
	};
	const fixed = {
		"/": shell,
		"/index.html": shell,
		"/explorer.js": scripts,
		"/explorer.css": styles,
		"/ui/basecoat.css": basecoat,
		"/ui/presentation.css": presentation
	};
	const handle = createLocalServer((req, res) => {
		const expected = handle.host();
		if ((req.headers.host ?? "") !== expected) {
			writeText(res, 403, "Forbidden\n");
			return;
		}
		const origin = req.headers.origin;
		if (origin !== void 0 && origin !== "" && origin !== `http://${expected}`) {
			writeText(res, 403, "Forbidden\n");
			return;
		}
		const url = req.url ?? "/";
		if (url.indexOf("?") !== -1) {
			writeText(res, 400, "Bad Request\n");
			return;
		}
		const path = url;
		const method = req.method ?? "GET";
		const isHead = method === "HEAD";
		const isGet = method === "GET";
		const asset = fixed[path];
		if (asset !== void 0) {
			if (!isGet && !isHead) return methodNotAllowed(res, "GET, HEAD");
			send(res, 200, asset, isHead);
			return;
		}
		if (path === "/api/model") {
			if (!isGet && !isHead) return methodNotAllowed(res, "GET, HEAD");
			send(res, 200, model, isHead);
			return;
		}
		if (path === "/api/workspace") {
			if (!isGet) return methodNotAllowed(res, "GET");
			let fresh;
			try {
				fresh = readWorkspaceObservation(workspace);
			} catch (error) {
				const message = error instanceof WorkspaceExplorerError ? error.message : `Observation failed (${error instanceof Error ? error.message : String(error)})`;
				res.writeHead(503, {
					...SECURITY_HEADERS,
					"Content-Type": "application/json; charset=utf-8"
				});
				res.end(JSON.stringify({ error: message }));
				return;
			}
			res.writeHead(200, {
				...SECURITY_HEADERS,
				"Content-Type": "application/json; charset=utf-8"
			});
			res.end(JSON.stringify(fresh));
			return;
		}
		writeText(res, 404, "Not Found\n");
	});
	await handle.listen();
	if (handle.port() === 0) {
		await handle.close();
		throw new WorkspaceExplorerError(EXIT.GENERIC, "workspace explorer did not bind a TCP port");
	}
	return {
		url: handle.url(),
		close: handle.close
	};
}
function send(res, status, asset, head) {
	res.writeHead(status, {
		...SECURITY_HEADERS,
		"Content-Type": asset.type
	});
	res.end(head ? void 0 : asset.body);
}
function writeText(res, status, body) {
	res.writeHead(status, {
		...SECURITY_HEADERS,
		"Content-Type": "text/plain; charset=utf-8"
	});
	res.end(body);
}
function methodNotAllowed(res, allow) {
	res.writeHead(405, {
		...SECURITY_HEADERS,
		"Content-Type": "text/plain; charset=utf-8",
		Allow: allow
	});
	res.end("Method Not Allowed\n");
}
//#endregion
//#region src/skills/kami-design-guide/scripts/workspace-view.ts
/**
* kami-design-guide command entry: explicit `serve` for the read-only
* workspace explorer. Ordinary guide routing never runs this.
*/
var WORKSPACE_VIEW_USAGE = [
	"Usage: workspace-view.mjs serve --workspace <hub> [--help]",
	"",
	"Commands:",
	"  serve --workspace <hub>",
	"      Serve a read-only local explorer of the workspace index and the five",
	"      skill handoffs. --workspace is the hub directory containing",
	"      workspace.md. No artifact bodies are served and nothing is written.",
	"",
	"Exit codes: 0 success/help, 2 usage, 3 unsafe root, 5 invalid workspace,",
	"1 missing packaged resources or runtime failure.",
	""
].join("\n");
var SERVE_FLAGS = [{
	flag: "--workspace",
	arg: "<hub>",
	required: true
}];
async function runWorkspaceView(argv = process.argv.slice(2)) {
	const [command, ...rest] = argv;
	if (command === void 0 || command === "--help" || command === "-h" || argv.includes("--help")) {
		console.log(WORKSPACE_VIEW_USAGE);
		return EXIT.OK;
	}
	if (command !== "serve") {
		console.error(`unknown command: ${command}\n${WORKSPACE_VIEW_USAGE}`);
		return EXIT.USAGE;
	}
	let workspace;
	try {
		workspace = fromCwd(parseFlags(rest, SERVE_FLAGS, { command: "serve" }).get("--workspace"));
	} catch (error) {
		console.error(error instanceof RangeError ? error.message : String(error));
		return EXIT.USAGE;
	}
	let server;
	try {
		server = await startWorkspaceExplorer({
			workspace,
			skillRoot: skillRoot(import.meta.url)
		});
	} catch (error) {
		if (error instanceof WorkspaceExplorerError) {
			console.error(error.message);
			return error.code;
		}
		console.error(error instanceof Error ? error.message : String(error));
		return EXIT.GENERIC;
	}
	console.log(`workspace explorer live at ${server.url}`);
	closeOnSignal(server);
	return EXIT.OK;
}
if (isMainModule(import.meta.url)) runWorkspaceView().then((code) => {
	process.exitCode = code;
}, (error) => {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = EXIT.GENERIC;
});
//#endregion
export { WORKSPACE_VIEW_USAGE, runWorkspaceView };
