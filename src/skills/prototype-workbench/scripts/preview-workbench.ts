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
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, relative, resolve } from 'node:path';

import { isMainModule, skillRoot } from '../../../shared/paths.js';

const USAGE = 'Usage: preview-workbench [--dir <path>] [--port <number>] [--help]';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const REQUIRED_ENTRIES = ['index.html', 'preview.html', 'specimen.html', 'registry.js'];

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv: string[]): { dir?: string; port: number } {
  let dir: string | undefined;
  let port = 0;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(USAGE);
      process.exit(0);
    } else if (arg === '--dir') {
      const value = argv[++i];
      if (value === undefined) {
        console.error(`error: --dir requires a path\n${USAGE}`);
        process.exit(2);
      }
      dir = value;
    } else if (arg === '--port') {
      const value = argv[++i];
      if (value === undefined || !/^\d+$/.test(value)) {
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
  return { dir, port };
}

function resolveRoot(dir: string | undefined): string {
  const root = dir === undefined ? join(skillRoot(import.meta.url), 'examples', 'design-system') : resolve(process.cwd(), dir);
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    fail(`error: missing root: ${root} (no fallback; pass an existing --dir or omit --dir for the installed example)`);
  }
  for (const entry of REQUIRED_ENTRIES) {
    if (!existsSync(join(root, entry))) {
      fail(`error: missing entry: ${join(root, entry)} (required in served root ${root}; no fallback)`);
    }
  }
  return root;
}

function sendError(res: ServerResponse, status: number, message: string): void {
  const body = `${status} ${message}\n`;
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

export function createPreviewServer(root: string): Server {
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendError(res, 405, `Method Not Allowed: ${req.method ?? ''} (GET/HEAD only)`);
      return;
    }
    let urlPath: string;
    try {
      urlPath = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
    } catch {
      sendError(res, 400, 'Bad Request: malformed URL');
      return;
    }
    if (urlPath === '/') urlPath = '/index.html';
    const filePath = resolve(root, `.${urlPath}`);
    const rel = relative(root, filePath);
    if (rel.startsWith('..') || rel === '..' || resolve(root, rel) !== filePath) {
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
    const type = MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const stream = createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) sendError(res, 404, `Not Found: ${urlPath}`);
      else res.end();
    });
    stream.pipe(res);
  });
}

export function main(argv: string[] = process.argv.slice(2)): void {
  const { dir, port } = parseArgs(argv);
  const root = resolveRoot(dir);
  const server = createPreviewServer(root);
  server.listen(port, '127.0.0.1', () => {
    const address = server.address();
    const actualPort = typeof address === 'object' && address !== null ? address.port : port;
    console.log(`Serving ${root}`);
    console.log(`http://127.0.0.1:${actualPort}/`);
  });
  const shutdown = (): void => {
    server.close(() => process.exit(0));
    // Force exit if connections linger.
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (isMainModule(import.meta.url)) {
  main();
}
