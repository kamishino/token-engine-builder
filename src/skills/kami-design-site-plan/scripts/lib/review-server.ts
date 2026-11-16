/**
 * Local review server for a sitemap review workspace.
 *
 * Serves the last-valid rendered view, pushes Server-Sent Events on validated
 * changes, and applies explicitly authorized presentation saves. It never
 * writes plans, exports, snapshots, or Git state except through the explicit
 * save/export routes, and never touches arbitrary filesystem paths.
 */
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, watch, writeFileSync, type FSWatcher } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Socket } from 'node:net';
import { dirname, join, relative, resolve, sep } from 'node:path';
import type { JsonObject } from '../../../../shared/tokens.js';
import { sha256Hex } from '../../../../shared/guard.js';
import { EXIT } from '../../../../shared/exit-codes.js';
import {
  applyCheckedEdit,
  checkTokenEdit,
  parsePageTypeDocument,
  REVIEW_STYLES,
  tokenFileForEdit,
  type EditablePrimitiveSpec,
  type ReviewStyleId,
} from './review-presentation.js';
import {
  buildReviewWorkspace,
  checkExistingRoot,
  computeLoadedRevision,
  copyRegularTree,
  exportSitemapReview,
  foundationAssets,
  loadWorkspace,
  savedTokensFor,
  type LoadedWorkspace,
} from './review-workspace.js';
import { renderSitemapHtml, SitemapReviewError } from './review.js';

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

function slash(path: string): string {
  return path.split(sep).join('/');
}

interface SaveBody {
  baseRevision: unknown;
  selectedStyle: unknown;
  tokenEdits: unknown;
  pageTypes: unknown;
}

interface CheckedSave {
  baseRevision: string;
  selectedStyle: ReviewStyleId;
  edits: Array<{ style: ReviewStyleId; spec: EditablePrimitiveSpec; path: string; record: JsonObject }>;
  pageTypesJson: string;
}

const MAX_BODY_BYTES = 1024 * 1024;

function readBody(req: IncomingMessage): Promise<{ kind: 'ok'; text: string } | { kind: 'too-large' } | { kind: 'aborted' }> {
  return new Promise((resolve) => {
    let size = 0;
    const chunks: Buffer[] = [];
    let settled = false;
    const done = (result: { kind: 'ok'; text: string } | { kind: 'too-large' } | { kind: 'aborted' }): void => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    req.on('data', (chunk: Buffer) => {
      if (size <= MAX_BODY_BYTES) {
        size += chunk.length;
        if (size <= MAX_BODY_BYTES) chunks.push(chunk);
      }
    });
    req.on('end', () => {
      if (size > MAX_BODY_BYTES) done({ kind: 'too-large' });
      else done({ kind: 'ok', text: Buffer.concat(chunks).toString('utf8') });
    });
    req.on('error', () => done({ kind: 'aborted' }));
    req.on('close', () => done({ kind: 'aborted' }));
  });
}

export async function startSitemapReview(options: { root: string }): Promise<SitemapReviewServer> {
  const rootAbs = resolve(options.root);
  checkExistingRoot(rootAbs);
  if (rootAbs.endsWith(`${sep}review`) !== true) {
    throw new SitemapReviewError(EXIT.REFUSAL, `review root must be a review workspace: ${rootAbs}`);
  }

  const sessionToken = randomBytes(16).toString('hex');
  let loaded: LoadedWorkspace | undefined;
  let html = '';
  let revision = '';
  let planRevision = '';
  let error: string | null = null;
  let lastBroadcast = '';
  const streams = new Set<ServerResponse>();
  const sockets = new Set<Socket>();
  const watchers = new Set<FSWatcher>();
  const srcWatchers = new Set<FSWatcher>();
  let debounce: ReturnType<typeof setTimeout> | undefined;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let validating = false;
  let revalidateQueued = false;
  let mutationInFlight = false;
  let saveCounter = 0;
  let closed = false;

  const broadcastState = (): void => {
    const payload = JSON.stringify({ revision, planRevision, error });
    if (payload === lastBroadcast) return;
    lastBroadcast = payload;
    for (const stream of [...streams]) {
      try {
        sendEvent(stream, 'review', payload);
      } catch {
        streams.delete(stream);
      }
    }
  };

  const renderCurrent = (next: LoadedWorkspace, nextRevision: string): string => {
    const saved = savedTokensFor(next);
    return renderSitemapHtml({
      plan: next.plan,
      sourceRef: slash(relative(next.publicDir, next.planAbs)),
      presentation: {
        shells: next.shells,
        tokenCss: next.tokenCss,
        cssNames: next.cssNames,
        selectedStyle: next.descriptor.selectedStyle,
        commonPatterns: next.patterns,
        pageTypes: next.pageTypes,
        styleTokens: saved,
        reviewRevision: nextRevision,
      },
      assets: foundationAssets(next.srcDir),
      mode: 'live',
    });
  };

  const validateNow = async (): Promise<void> => {
    if (validating) {
      revalidateQueued = true;
      return;
    }
    validating = true;
    try {
      for (;;) {
        revalidateQueued = false;
        try {
          const next = await loadWorkspace(rootAbs);
          const nextRevision = computeLoadedRevision(next);
          loaded = next;
          planRevision = next.plan.planRevision;
          if (nextRevision !== revision || error !== null) {
            revision = nextRevision;
            try {
              html = renderCurrent(next, nextRevision);
            } catch (renderError) {
              error = renderError instanceof Error ? renderError.message : String(renderError);
              broadcastState();
              // Retrying cannot succeed until sources change; keep the
              // previous HTML and wait for the next file event.
              if (!revalidateQueued) break;
              continue;
            }
            error = null;
          }
          broadcastState();
        } catch (validationError) {
          error = validationError instanceof Error ? validationError.message : String(validationError);
          broadcastState();
        }
        if (!revalidateQueued) break;
      }
    } finally {
      validating = false;
    }
  };

  const scheduleValidate = (): void => {
    if (closed) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      debounce = undefined;
      void validateNow();
    }, 100);
  };

  function watchDir(dir: string, onEvent: () => void): FSWatcher | undefined {
    let watcher: FSWatcher;
    try {
      watcher = watch(dir, onEvent);
    } catch {
      return undefined;
    }
    watchers.add(watcher);
    watcher.on('error', (watchError) => {
      error = `Watcher failed (${watchError instanceof Error ? watchError.message : String(watchError)})`;
      broadcastState();
      void closeServer().catch(() => undefined);
    });
    return watcher;
  }

  const suspendSrcWatchers = (): void => {
    for (const watcher of [...srcWatchers]) {
      try {
        watcher.close();
      } catch {
        // Already closed.
      }
      watchers.delete(watcher);
      srcWatchers.delete(watcher);
    }
  };

  const refreshSrcWatchers = (): void => {
    suspendSrcWatchers();
    if (closed) return;
    const base = join(rootAbs, 'src');
    const dirs = [base, join(base, 'styles')];
    for (const style of REVIEW_STYLES) dirs.push(join(base, 'styles', style, 'tokens'));
    for (const dir of dirs) {
      const watcher = watchDir(dir, scheduleValidate);
      if (watcher !== undefined) srcWatchers.add(watcher);
    }
  };

  const digestSources = (srcDir: string): Map<string, string> => {
    const digests = new Map<string, string>();
    const walk = (current: string): void => {
      const entries = readdirSync(current, { withFileTypes: true });
      for (const entry of entries) {
        const abs = join(current, entry.name);
        if (entry.isSymbolicLink()) throw new SitemapReviewError(EXIT.VALIDATION, `review sources contain a symlink: ${abs}`);
        else if (entry.isDirectory()) walk(abs);
        else if (entry.isFile()) digests.set(slash(relative(srcDir, abs)), sha256Hex(readFileSync(abs)));
        else throw new SitemapReviewError(EXIT.VALIDATION, `review sources contain a non-regular file: ${abs}`);
      }
    };
    walk(srcDir);
    return digests;
  };
  const checkSaveBody = (body: SaveBody): CheckedSave => {
    if (typeof body !== 'object' || body === null) {
      throw new SitemapReviewError(EXIT.VALIDATION, 'save body must be an object');
    }
    if (typeof body.baseRevision !== 'string' || body.baseRevision === '') {
      throw new SitemapReviewError(EXIT.VALIDATION, 'save needs a baseRevision');
    }
    if (!REVIEW_STYLES.includes(body.selectedStyle as ReviewStyleId)) {
      throw new SitemapReviewError(EXIT.VALIDATION, 'save needs a known selectedStyle');
    }
    if (!Array.isArray(body.tokenEdits)) {
      throw new SitemapReviewError(EXIT.VALIDATION, 'save needs a tokenEdits array');
    }
    const seen = new Set<string>();
    const edits = body.tokenEdits.map((edit) => {
      if (typeof edit !== 'object' || edit === null) {
        throw new SitemapReviewError(EXIT.VALIDATION, 'save token edit must be an object');
      }
      const candidate = edit as { style?: unknown; path?: unknown; $type?: unknown; $value?: unknown };
      if (typeof candidate.path !== 'string') {
        throw new SitemapReviewError(EXIT.VALIDATION, 'save token edit needs a path');
      }
      const checked = checkTokenEdit(candidate.style as ReviewStyleId, candidate.path, candidate.$type, candidate.$value);
      const style = candidate.style as ReviewStyleId;
      const unique = `${style} ${candidate.path}`;
      if (seen.has(unique)) throw new SitemapReviewError(EXIT.VALIDATION, `duplicate save edit for "${candidate.path}"`);
      seen.add(unique);
      return { style, spec: checked.spec, path: candidate.path, record: checked.record };
    });
    let pageTypesJson: string;
    try {
      pageTypesJson = JSON.stringify(body.pageTypes);
    } catch {
      throw new SitemapReviewError(EXIT.VALIDATION, 'save pageTypes must be JSON serializable');
    }
    parsePageTypeDocument(pageTypesJson, 'saved page types');
    return { baseRevision: body.baseRevision, selectedStyle: body.selectedStyle as ReviewStyleId, edits, pageTypesJson };
  };

  const applySave = async (checked: CheckedSave): Promise<{ saved: true; planRevision: string; reviewRevision: string }> => {
    if (mutationInFlight) {
      throw new SitemapReviewError(EXIT.REFUSAL, 'another presentation save is in flight');
    }
    mutationInFlight = true;
    try {
      const current = await loadWorkspace(rootAbs);
      const currentRevision = computeLoadedRevision(current);
      if (currentRevision !== checked.baseRevision) {
        throw new SitemapReviewError(EXIT.REFUSAL, 'presentation changed since this draft; reload before saving');
      }
      const liveDigest = digestSources(current.srcDir);
      const staging = mkdtempSync(join(dirname(rootAbs), '.sitemap-review-save-'));
      try {
        const stagingSrc = join(staging, 'src');
        copyRegularTree(current.srcDir, stagingSrc, 'review sources');
        const byFile = new Map<string, typeof checked.edits>();
        for (const edit of checked.edits) {
          const file = tokenFileForEdit(join(stagingSrc, 'styles', edit.style), edit.spec);
          const list = byFile.get(file) ?? [];
          list.push(edit);
          byFile.set(file, list);
        }
        for (const [file, list] of byFile) {
          let parsed: unknown;
          try {
            parsed = JSON.parse(readFileSync(file, 'utf8'));
          } catch (error) {
            throw new SitemapReviewError(EXIT.VALIDATION, `saved token file is not valid JSON: ${file}`, { cause: error });
          }
          if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
            throw new SitemapReviewError(EXIT.VALIDATION, `saved token file is not an object: ${file}`);
          }
          const tree = parsed as Record<string, unknown>;
          for (const edit of list) applyCheckedEdit(tree, edit.path, edit.record);
          writeFileSync(file, `${JSON.stringify(tree, null, 2)}\n`, 'utf8');
        }
        writeFileSync(join(stagingSrc, 'page-types.json'), `${JSON.stringify(JSON.parse(checked.pageTypesJson), null, 2)}\n`, 'utf8');
        writeFileSync(
          join(staging, 'review.json'),
          `${JSON.stringify({ kind: 'sitemap-review-workspace', schemaVersion: 1, name: current.descriptor.name, planPath: current.planAbs, workspacePath: current.descriptor.workspacePath, selectedStyle: checked.selectedStyle }, null, 2)}\n`,
          'utf8',
        );
        await loadWorkspace(staging);
        const fresh = digestSources(current.srcDir);
        if (fresh.size !== liveDigest.size || [...fresh.entries()].some(([path, hash]) => liveDigest.get(path) !== hash)) {
          throw new SitemapReviewError(EXIT.REFUSAL, 'presentation changed during save; reload before saving');
        }
        const backup = join(rootAbs, `.sitemap-review-backup-${process.pid}-${saveCounter}`);
        saveCounter += 1;
        suspendSrcWatchers();
        try {
          renameSync(join(rootAbs, 'src'), backup);
        } catch (error) {
          throw new SitemapReviewError(EXIT.GENERIC, `save failed to stage owned sources: ${rootAbs}`, { cause: error });
        }
        try {
          renameSync(stagingSrc, join(rootAbs, 'src'));
        } catch (error) {
          try {
            renameSync(backup, join(rootAbs, 'src'));
          } catch (restoreError) {
            throw new SitemapReviewError(
              EXIT.GENERIC,
              `save failed and rollback failed; backup retained at ${backup}`,
              { cause: restoreError },
            );
          }
          throw new SitemapReviewError(EXIT.GENERIC, `save failed to publish owned sources: ${rootAbs}`, { cause: error });
        }
        rmSync(backup, { recursive: true, force: true });
        writeFileSync(
          join(rootAbs, 'review.json'),
          `${JSON.stringify({ kind: 'sitemap-review-workspace', schemaVersion: 1, name: current.descriptor.name, planPath: current.descriptor.planPath, workspacePath: current.descriptor.workspacePath, selectedStyle: checked.selectedStyle }, null, 2)}\n`,
          'utf8',
        );
        refreshSrcWatchers();
      } catch (error) {
        rmSync(staging, { recursive: true, force: true });
        throw error;
      }
      const rebuilt = await buildReviewWorkspace(rootAbs);
      await validateNow();
      return { saved: true as const, planRevision: rebuilt.planRevision, reviewRevision: rebuilt.reviewRevision };
    } finally {
      mutationInFlight = false;
    }
  };

  const statusFor = (error: unknown): { status: number; message: string } => {
    if (error instanceof SitemapReviewError) {
      if (error.code === EXIT.VALIDATION) return { status: 422, message: error.message };
      if (error.code === EXIT.REFUSAL) return { status: 409, message: error.message };
      return { status: 500, message: error.message };
    }
    return { status: 500, message: error instanceof Error ? error.message : String(error) };
  };

  const server: Server = createServer((req: IncomingMessage, res: ServerResponse) => {
    void (async () => {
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
      const url = req.url ?? '/';
      const path = url.split('?')[0];
      if (path === '/' || path === '/index.html') {
        if (req.method !== 'GET') {
          res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Method Not Allowed\n');
          return;
        }
        await validateNow();
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        res.end(html);
        return;
      }
      if (path === '/events') {
        if (req.method !== 'GET') {
          res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Method Not Allowed\n');
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          'X-Content-Type-Options': 'nosniff',
        });
        sendEvent(res, 'review', JSON.stringify({ revision, planRevision, error }));
        streams.add(res);
        req.on('close', () => streams.delete(res));
        return;
      }
      if (path === '/source') {
        if (req.method !== 'GET') {
          res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Method Not Allowed\n');
          return;
        }
        const current = loaded;
        if (current === undefined) {
          res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Source plan unavailable\n');
          return;
        }
        let source: string;
        try {
          source = readFileSync(current.planAbs, 'utf8');
        } catch {
          res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Source plan unavailable\n');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
        res.end(source);
        return;
      }
      if (path === '/session') {
        if (req.method !== 'GET') {
          res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Method Not Allowed\n');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        res.end(JSON.stringify({ token: sessionToken }));
        return;
      }
      if (path === '/api/save' || path === '/api/export') {
        if (req.method !== 'POST') {
          res.writeHead(405, { Allow: 'POST', 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Method Not Allowed\n');
          return;
        }
        if (origin !== `http://${expected}`) {
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Forbidden\n');
          return;
        }
        const contentType = req.headers['content-type'] ?? '';
        if (!contentType.startsWith('application/json')) {
          res.writeHead(422, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Save body must be JSON\n');
          return;
        }
        if (req.headers['x-review-token'] !== sessionToken) {
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Forbidden\n');
          return;
        }
        const body = await readBody(req);
        if (body.kind === 'too-large') {
          res.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Save body too large\n');
          return;
        }
        if (body.kind === 'aborted') return;
        try {
          if (path === '/api/save') {
            let parsed: unknown;
            try {
              parsed = JSON.parse(body.text);
            } catch (parseError) {
              throw new SitemapReviewError(EXIT.VALIDATION, `save body is not valid JSON (${parseError instanceof Error ? parseError.message : String(parseError)})`);
            }
            const result = await applySave(checkSaveBody(parsed as SaveBody));
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
            res.end(JSON.stringify(result));
          } else {
            const result = await exportSitemapReview({ root: rootAbs });
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
            res.end(JSON.stringify(result));
          }
        } catch (error) {
          const { status, message } = statusFor(error);
          res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(`${message}\n`);
        }
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found\n');
    })().catch((error: unknown) => {
      try {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`${error instanceof Error ? error.message : String(error)}\n`);
      } catch {
        // Client already gone.
      }
    });
  });
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });

  const closeServer = async (): Promise<void> => {
    closed = true;
    clearTimeout(debounce);
    debounce = undefined;
    clearInterval(heartbeat);
    heartbeat = undefined;
    for (const watcher of [...watchers]) {
      try {
        watcher.close();
      } catch {
        // Already closed.
      }
      watchers.delete(watcher);
    }
    srcWatchers.clear();
    for (const stream of [...streams]) {
      try {
        stream.end();
      } catch {
        // Already closed.
      }
      streams.delete(stream);
    }
    for (const socket of [...sockets]) socket.destroy();
    sockets.clear();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  };

  try {
    await validateNow();
    if (loaded === undefined || html === '') {
      throw new Error(error ?? 'review workspace failed to load');
    }
    watchDir(dirname(loaded.planAbs), scheduleValidate);
    watchDir(dirname(rootAbs), scheduleValidate);
    refreshSrcWatchers();
  } catch (error) {
    for (const watcher of [...watchers]) {
      try {
        watcher.close();
      } catch {
        // Already closed.
      }
    }
    watchers.clear();
    srcWatchers.clear();
    throw error;
  }

  // `lib` is ES2022, so `Promise.withResolvers` is unavailable to the type
  // checker; the executor form is the repo-compatible equivalent here.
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

  return { url: `http://127.0.0.1:${port}/`, close: closeServer };
}
