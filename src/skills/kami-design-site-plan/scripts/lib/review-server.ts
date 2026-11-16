/**
 * Read-only local preview server for a website plan review.
 *
 * Serves the last-valid rendered view, pushes Server-Sent Events on validated
 * changes, and never writes plans, exports, Git state, or the filesystem.
 * The caller owns process signals: `close()` awaits full cleanup.
 */
import { readFileSync, watch, type FSWatcher } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Socket } from 'node:net';
import { dirname, relative, resolve, sep } from 'node:path';
import { parseWebsitePlan, websitePlanMetadata, type WebsitePlanMetadata } from '../../../../shared/website-plan.js';
import type { SitemapAssets } from './review.js';
import { renderSitemapHtml } from './review.js';

export interface SitemapReviewState {
  revision: string;
  html: string;
  error: string | null;
}

export interface SitemapReviewServer {
  url: string;
  close(): Promise<void>;
}

function sendEvent(res: ServerResponse, name: string, data: string): void {
  res.write(`event: ${name}\ndata: ${data}\n\n`);
}

function boundPort(server: Server): number {
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('review server is not bound to a local port');
  }
  return address.port;
}

export async function startSitemapReview(options: {
  planPath: string;
  assets: SitemapAssets;
}): Promise<SitemapReviewServer> {
  const planAbs = resolve(options.planPath);
  let markdown: string;
  try {
    markdown = readFileSync(planAbs, 'utf8');
  } catch (error) {
    throw new Error(`cannot read plan (${error instanceof Error ? error.message : String(error)})`, { cause: error });
  }
  let plan: WebsitePlanMetadata;
  try {
    plan = websitePlanMetadata(parseWebsitePlan(markdown, planAbs));
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : String(error), { cause: error });
  }
  // Display the plan path relative to the invoking directory when it stays
  // inside it, mirroring the export snapshot label; otherwise absolute.
  const cwdRelative = relative(process.cwd(), planAbs).split(sep).join('/');
  const sourceRef = cwdRelative.startsWith('..') || cwdRelative === '' ? planAbs : cwdRelative;
  let html = renderSitemapHtml(plan, sourceRef, options.assets, 'live');
  let revision = plan.planRevision;
  let error: string | null = null;
  const streams = new Set<ServerResponse>();
  let debounce: ReturnType<typeof setTimeout> | undefined;
  let heartbeat: ReturnType<typeof setInterval> | undefined;

  const broadcast = (): void => {
    const payload = JSON.stringify({ revision, error });
    for (const stream of [...streams]) {
      try {
        sendEvent(stream, 'review', payload);
      } catch {
        streams.delete(stream);
      }
    }
  };

  const reload = (): void => {
    let next: string;
    try {
      next = readFileSync(planAbs, 'utf8');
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
        html = renderSitemapHtml(plan, sourceRef, options.assets, 'live');
      }
      error = null;
      broadcast();
    } catch (validationError) {
      error = validationError instanceof Error ? validationError.message : String(validationError);
      broadcast();
    }
  };

  const scheduleReload = (): void => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      debounce = undefined;
      reload();
    }, 100);
  };

  // Watch the parent directory, not the inode: atomic editor saves replace
  // the file, so a handle on the old inode would miss renames.
  let watcher: FSWatcher;
  try {
    watcher = watch(dirname(planAbs), (_eventType, filename) => {
      if (filename !== undefined && String(filename) !== planAbs.split(/[\\/]/).pop()) return;
      // Rename events and missing filenames always revalidate; the filename
      // alone is not trustworthy after an atomic save.
      scheduleReload();
    });
  } catch (watchError) {
    throw new Error(`cannot watch plan directory (${watchError instanceof Error ? watchError.message : String(watchError)})`, { cause: watchError });
  }

  const sockets = new Set<Socket>();
  const server: Server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const expected = `127.0.0.1:${boundPort(server)}`;
    const host = req.headers.host ?? '';
    if (host !== expected) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden\n');
      return;
    }
    const origin = req.headers.origin;
    if (typeof origin === 'string' && origin !== '' && origin !== `http://${expected}`) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden\n');
      return;
    }
    if (req.method !== 'GET') {
      res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed\n');
      return;
    }
    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(html);
      return;
    }
    if (req.url === '/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-Content-Type-Options': 'nosniff',
      });
      sendEvent(res, 'review', JSON.stringify({ revision, error }));
      streams.add(res);
      req.on('close', () => streams.delete(res));
      return;
    }
    if (req.url === '/source') {
      let source: string;
      try {
        source = readFileSync(planAbs, 'utf8');
      } catch {
        res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Source plan unavailable\n');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
      res.end(source);
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found\n');
  });
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });
  watcher.on('error', (watchError) => {
    error = `Watcher failed (${watchError instanceof Error ? watchError.message : String(watchError)})`;
    broadcast();
    void closeServer().catch(() => undefined);
  });

  async function closeServer(): Promise<void> {
    clearTimeout(debounce);
    debounce = undefined;
    clearInterval(heartbeat);
    heartbeat = undefined;
    try {
      watcher.close();
    } catch {
      // Already closed.
    }
    streams.clear();
    // `lib` is ES2022, so `Promise.withResolvers` is unavailable to the type
    // checker; the executor form is the repo-compatible equivalent here.
    await new Promise<void>((resolve) => server.close(() => resolve()));
    for (const socket of sockets) socket.destroy();
    sockets.clear();
  }

  const listening = new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', reject);
      resolve();
    });
  });
  await listening;
  const port = boundPort(server);
  heartbeat = setInterval(() => {
    for (const stream of [...streams]) {
      try {
        stream.write(': heartbeat\n\n');
      } catch {
        streams.delete(stream);
      }
    }
  }, 20000);
  heartbeat.unref();

  return {
    url: `http://127.0.0.1:${port}/`,
    close: closeServer,
  };
}
