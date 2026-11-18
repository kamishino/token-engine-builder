/**
 * Read-only HTTP surface for the workspace explorer.
 *
 * Serves packaged shell/style/script buffers and JSON observations of a fixed
 * workspace hub. It never serves artifact bodies, writes, watches files or
 * executes a skill.
 */
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Socket } from 'node:net';
import { join, resolve } from 'node:path';
import { EXIT } from '../../../../shared/exit-codes.js';
import { readKamiUiResources } from '../../../../shared/ui.js';
import { WorkspaceExplorerError } from './errors.js';
import { SKILL_MAP } from './skill-map.js';
import { readWorkspaceObservation } from './workspace-observation.js';

export interface WorkspaceExplorerServer {
  url: string;
  close(): Promise<void>;
}

export interface StartWorkspaceExplorerOptions {
  /** Hub directory containing `workspace.md`. */
  workspace: string;
  /** Installed guide skill root supplying assets and shared UI. */
  skillRoot: string;
}

const ASSET_DIR = ['assets', 'workspace-explorer'] as const;
const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

interface Asset {
  body: Buffer;
  type: string;
}

function readAsset(skillRoot: string, ...segments: string[]): Buffer {
  const path = join(skillRoot, ...ASSET_DIR, ...segments);
  try {
    return readFileSync(path);
  } catch (error) {
    throw new WorkspaceExplorerError(
      EXIT.GENERIC,
      `workspace explorer asset missing: ${path} (${error instanceof Error ? error.message : String(error)})`,
    );
  }
}

export async function startWorkspaceExplorer(
  options: StartWorkspaceExplorerOptions,
): Promise<WorkspaceExplorerServer> {
  const workspace = resolve(options.workspace);
  const skillRoot = resolve(options.skillRoot);

  // Startup fails closed when the packaged presentation or observation is unusable.
  readWorkspaceObservation(workspace);
  let ui;
  try {
    ui = readKamiUiResources(join(skillRoot, 'templates', 'kami-ui'));
  } catch (error) {
    throw new WorkspaceExplorerError(
      EXIT.GENERIC,
      `shared UI resource missing for the workspace explorer: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const shell: Asset = {
    body: readAsset(skillRoot, 'index.html'),
    type: 'text/html; charset=utf-8',
  };
  const scripts: Asset = {
    body: readAsset(skillRoot, 'explorer.js'),
    type: 'text/javascript; charset=utf-8',
  };
  const styles: Asset = {
    body: readAsset(skillRoot, 'explorer.css'),
    type: 'text/css; charset=utf-8',
  };
  const basecoat: Asset = {
    body: Buffer.from(ui.vendor['basecoat.cdn.min.css'] ?? '', 'utf8'),
    type: 'text/css; charset=utf-8',
  };
  const presentation: Asset = {
    body: Buffer.from(ui.presentationCss, 'utf8'),
    type: 'text/css; charset=utf-8',
  };
  const model: Asset = {
    body: Buffer.from(JSON.stringify(SKILL_MAP), 'utf8'),
    type: 'application/json; charset=utf-8',
  };
  const fixed: Record<string, Asset> = {
    '/': shell,
    '/index.html': shell,
    '/explorer.js': scripts,
    '/explorer.css': styles,
    '/ui/basecoat.css': basecoat,
    '/ui/presentation.css': presentation,
  };

  const server: Server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const expected = `127.0.0.1:${boundPort(server)}`;
    if ((req.headers.host ?? '') !== expected) {
      writeText(res, 403, 'Forbidden\n');
      return;
    }
    const origin = req.headers.origin;
    if (origin !== undefined && origin !== '' && origin !== `http://${expected}`) {
      writeText(res, 403, 'Forbidden\n');
      return;
    }
    const url = req.url ?? '/';
    const queryIndex = url.indexOf('?');
    if (queryIndex !== -1) {
      writeText(res, 400, 'Bad Request\n');
      return;
    }
    const path = url;
    const method = req.method ?? 'GET';
    const isHead = method === 'HEAD';
    const isGet = method === 'GET';

    const asset = fixed[path];
    if (asset !== undefined) {
      if (!isGet && !isHead) return methodNotAllowed(res, 'GET, HEAD');
      send(res, 200, asset, isHead);
      return;
    }
    if (path === '/api/model') {
      if (!isGet && !isHead) return methodNotAllowed(res, 'GET, HEAD');
      send(res, 200, model, isHead);
      return;
    }
    if (path === '/api/workspace') {
      if (!isGet) return methodNotAllowed(res, 'GET');
      let fresh;
      try {
        fresh = readWorkspaceObservation(workspace);
      } catch (error) {
        const message =
          error instanceof WorkspaceExplorerError
            ? error.message
            : `Observation failed (${error instanceof Error ? error.message : String(error)})`;
        res.writeHead(503, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: message }));
        return;
      }
      res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(fresh));
      return;
    }
    writeText(res, 404, 'Not Found\n');
  });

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
    // `lib` is ES2022, so Promise.withResolvers is unavailable to the type checker.
    await new Promise<void>((done) => server.close(() => done()));
  };

  await new Promise<void>((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', rejectListen);
      resolveListen();
    });
  });

  const address = server.address();
  if (address === null || typeof address === 'string') {
    await close();
    throw new WorkspaceExplorerError(EXIT.GENERIC, 'workspace explorer did not bind a TCP port');
  }
  const url = `http://127.0.0.1:${address.port}/`;
  return { url, close };
}

function boundPort(server: Server): number {
  const address = server.address();
  if (address === null || typeof address === 'string') return 0;
  return address.port;
}

function send(res: ServerResponse, status: number, asset: Asset, head: boolean): void {
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': asset.type });
  res.end(head ? undefined : asset.body);
}

function writeText(res: ServerResponse, status: number, body: string): void {
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(body);
}

function methodNotAllowed(res: ServerResponse, allow: string): void {
  res.writeHead(405, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    Allow: allow,
  });
  res.end('Method Not Allowed\n');
}
