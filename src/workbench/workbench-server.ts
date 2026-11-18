/**
 * Local static origin for one published workbench workspace.
 *
 * Serves only `<root>/public` over `127.0.0.1`: either the full workbench
 * surface or the Preview-only surface a client is given. Every response is
 * `no-store`, the owned output inventory is revalidated when its marker
 * changes, and nothing is built, watched or mutated here.
 */
import { lstatSync, readFileSync, realpathSync, type Stats } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Socket } from 'node:net';
import { join, resolve } from 'node:path';
import { EXIT } from '../shared/exit-codes.js';
import {
  isPreviewOutputFile,
  validateWorkbenchOutput,
  WorkbenchBuildError,
} from './workbench-build.js';
import { canonicalize, isWithin } from './workbench-paths.js';

export type WorkbenchSurface = 'workbench' | 'preview';

export interface WorkbenchServer {
  url: string;
  close(): Promise<void>;
}

export interface StartWorkbenchServerOptions {
  /** Workspace root; the served tree is `<root>/public`. */
  root: string;
  surface?: WorkbenchSurface;
  port?: number;
}

const MARKER = '.workbench-output.json';
const CORE_FILES: Record<string, true> = {
  'index.html': true,
  'preview.html': true,
  'build/workbench.js': true,
  'build/workbench.css': true,
};
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

interface Inventory {
  marker: string;
  files: Set<string>;
}

function readInventory(publicDir: string): Inventory {
  const files = validateWorkbenchOutput(publicDir);
  const marker = readFileSync(join(publicDir, MARKER), 'utf8');
  return { marker, files: new Set(files) };
}

export async function startWorkbenchServer(
  options: StartWorkbenchServerOptions,
): Promise<WorkbenchServer> {
  const root = resolve(options.root);
  const surface = options.surface ?? 'workbench';
  if (surface !== 'workbench' && surface !== 'preview') {
    throw new RangeError(`surface must be "workbench" or "preview", got ${JSON.stringify(surface)}`);
  }
  const port = options.port ?? 0;
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new RangeError(`port must be an integer from 0 to 65535, got ${JSON.stringify(port)}`);
  }

  const publicDir = join(root, 'public');
  const canonicalPublic = canonicalize(publicDir);
  let inventory = readInventory(publicDir);

  const current = (): Inventory | null => {
    let marker: string;
    try {
      marker = readFileSync(join(publicDir, MARKER), 'utf8');
    } catch {
      return null;
    }
    if (marker === inventory.marker) return inventory;
    try {
      const next = readInventory(publicDir);
      inventory = next;
      return next;
    } catch {
      // A failed revalidation must not replace the last good inventory.
      return null;
    }
  };

  const headers = (contentType: string): Record<string, string> => ({
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...(surface === 'preview' ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
  });

  const send = (res: ServerResponse, status: number, body: string, type = 'text/plain; charset=utf-8'): void => {
    res.writeHead(status, headers(type));
    res.end(res.req.method === 'HEAD' ? undefined : body);
  };

  const server: Server = createServer((req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      send(res, 405, 'Method Not Allowed\n');
      return;
    }

    const rawUrl = req.url ?? '/';
    const rawPath = rawUrl.split('?')[0] ?? '';
    if (/%(2f|5c)/i.test(rawPath)) {
      send(res, 400, 'Bad Request\n');
      return;
    }
    let decoded: string;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      send(res, 400, 'Bad Request\n');
      return;
    }
    if (decoded.includes('\0') || decoded.includes('\\')) {
      send(res, 400, 'Bad Request\n');
      return;
    }

    if (decoded === '/') {
      if (surface === 'preview') {
        res.writeHead(302, { ...headers('text/plain; charset=utf-8'), Location: '/preview.html' });
        res.end();
        return;
      }
      serveFile('index.html', req, res);
      return;
    }
    serveFile(decoded.replace(/^\//, ''), req, res);
  });

  function serveFile(relative: string, req: IncomingMessage, res: ServerResponse): void {
    const segments = relative.split('/');
    if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
      send(res, 404, 'Not Found\n');
      return;
    }
    if (!isPreviewOutputFile(relative) && relative !== 'index.html') {
      send(res, 404, 'Not Found\n');
      return;
    }
    if (surface === 'preview' && !isPreviewOutputFile(relative)) {
      send(res, 404, 'Not Found\n');
      return;
    }

    const active = current();
    if (active === null || !active.files.has(relative)) {
      if (CORE_FILES[relative] === true) {
        send(res, 503, 'Workbench output unavailable; rebuild and retry.\n');
        return;
      }
      send(res, 404, 'Not Found\n');
      return;
    }

    let real: string;
    let stats: Stats;
    try {
      real = realpathSync(join(publicDir, ...segments));
      stats = lstatSync(real);
    } catch {
      send(res, 503, 'Workbench output unavailable; rebuild and retry.\n');
      return;
    }
    if (!isWithin(real, canonicalPublic) || stats.isSymbolicLink() || !stats.isFile()) {
      send(res, 404, 'Not Found\n');
      return;
    }

    let body: Buffer;
    try {
      body = readFileSync(real);
    } catch {
      send(res, 503, 'Workbench output unavailable; rebuild and retry.\n');
      return;
    }
    const extension = relative.slice(relative.lastIndexOf('.')).toLowerCase();
    const type = MIME[extension] ?? 'application/octet-stream';
    res.writeHead(200, { ...headers(type), 'Content-Length': String(body.byteLength) });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  const sockets = new Set<Socket>();
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });

  let closed = false;
  const close = async (): Promise<void> => {
    if (closed) return;
    closed = true;
    for (const socket of [...sockets]) socket.destroy();
    sockets.clear();
    // `lib` is ES2022, so Promise.withResolvers is unavailable to the type
    // checker; the executor form is the repo-compatible equivalent.
    await new Promise<void>((done) => server.close(() => done()));
  };

  await new Promise<void>((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', rejectListen);
      resolveListen();
    });
  });

  const address = server.address();
  if (address === null || typeof address === 'string') {
    await close();
    throw new WorkbenchBuildError(EXIT.GENERIC, 'workbench server did not bind a TCP port');
  }
  return { url: `http://127.0.0.1:${address.port}/`, close };
}
