#!/usr/bin/env node
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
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
//#region src/skills/prototype-workbench/scripts/preview-workbench.ts
/**
* preview-workbench — Read-only static preview for a Prototype Workbench output.
*
* Usage: preview-workbench [--dir <path>] [--port <number>] [--help]
*
* With no --dir, serves the installed examples/design-system. With --dir,
* serves that explicitly selected vanilla outputRoot (cwd-relative or
* absolute); no other folder is ever inferred or used as a fallback.
* GET/HEAD only; no writes or editor endpoints. Binds 127.0.0.1.
*/
var USAGE = "Usage: preview-workbench [--dir <path>] [--port <number>] [--help]";
var MIME = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".webp": "image/webp",
	".png": "image/png",
	".svg": "image/svg+xml"
};
var REQUIRED_ENTRIES = [
	"index.html",
	"preview.html",
	"specimen.html",
	"registry.js"
];
function fail(message) {
	console.error(message);
	process.exit(1);
}
function parseArgs(argv) {
	let dir;
	let port = 0;
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--help" || arg === "-h") {
			console.log(USAGE);
			process.exit(0);
		} else if (arg === "--dir") {
			const value = argv[++i];
			if (value === void 0) {
				console.error(`error: --dir requires a path\n${USAGE}`);
				process.exit(2);
			}
			dir = value;
		} else if (arg === "--port") {
			const value = argv[++i];
			if (value === void 0 || !/^\d+$/.test(value)) {
				console.error(`error: --port requires an integer 0..65535\n${USAGE}`);
				process.exit(2);
			}
			port = Number(value);
			if (port > 65535) {
				console.error(`error: --port must be 0..65535, got ${value}\n${USAGE}`);
				process.exit(2);
			}
		} else {
			console.error(`error: unknown argument ${arg}\n${USAGE}`);
			process.exit(2);
		}
	}
	return {
		dir,
		port
	};
}
function resolveRoot(dir) {
	const root = dir === void 0 ? join(skillRoot(import.meta.url), "examples", "design-system") : resolve(process.cwd(), dir);
	if (!existsSync(root) || !statSync(root).isDirectory()) fail(`error: missing root: ${root} (no fallback; pass an existing --dir or omit --dir for the installed example)`);
	for (const entry of REQUIRED_ENTRIES) if (!existsSync(join(root, entry))) fail(`error: missing entry: ${join(root, entry)} (required in served root ${root}; no fallback)`);
	return root;
}
function sendError(res, status, message) {
	const body = `${status} ${message}\n`;
	res.writeHead(status, {
		"Content-Type": "text/plain; charset=utf-8",
		"Content-Length": Buffer.byteLength(body)
	});
	res.end(body);
}
function createPreviewServer(root) {
	return createServer((req, res) => {
		if (req.method !== "GET" && req.method !== "HEAD") {
			sendError(res, 405, `Method Not Allowed: ${req.method ?? ""} (GET/HEAD only)`);
			return;
		}
		let urlPath;
		try {
			urlPath = decodeURIComponent(new URL(req.url ?? "/", "http://127.0.0.1").pathname);
		} catch {
			sendError(res, 400, "Bad Request: malformed URL");
			return;
		}
		if (urlPath === "/") urlPath = "/index.html";
		const filePath = resolve(root, `.${urlPath}`);
		const rel = relative(root, filePath);
		if (rel.startsWith("..") || rel === ".." || resolve(root, rel) !== filePath) {
			sendError(res, 403, `Forbidden: ${urlPath} (outside served root)`);
			return;
		}
		let stat;
		try {
			stat = statSync(filePath);
		} catch {
			sendError(res, 404, `Not Found: ${urlPath}`);
			return;
		}
		if (!stat.isFile()) {
			sendError(res, 404, `Not Found: ${urlPath}`);
			return;
		}
		const type = MIME[extname(filePath).toLowerCase()] ?? "application/octet-stream";
		res.writeHead(200, {
			"Content-Type": type,
			"Content-Length": stat.size
		});
		if (req.method === "HEAD") {
			res.end();
			return;
		}
		const stream = createReadStream(filePath);
		stream.on("error", () => {
			if (!res.headersSent) sendError(res, 404, `Not Found: ${urlPath}`);
			else res.end();
		});
		stream.pipe(res);
	});
}
function main(argv = process.argv.slice(2)) {
	const { dir, port } = parseArgs(argv);
	const root = resolveRoot(dir);
	const server = createPreviewServer(root);
	server.listen(port, "127.0.0.1", () => {
		const address = server.address();
		const actualPort = typeof address === "object" && address !== null ? address.port : port;
		console.log(`Serving ${root}`);
		console.log(`http://127.0.0.1:${actualPort}/`);
	});
	const shutdown = () => {
		server.close(() => process.exit(0));
		setTimeout(() => process.exit(0), 2e3).unref();
	};
	process.on("SIGINT", shutdown);
	process.on("SIGTERM", shutdown);
}
if (isMainModule(import.meta.url)) main();
//#endregion
export { createPreviewServer, main };
