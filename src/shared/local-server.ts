/**
 * Loopback-only HTTP server lifecycle shared by the bundled preview and
 * review servers: one `127.0.0.1` bind, tracked sockets destroyed on close,
 * and one signal-handling helper for CLI entries.
 */
import { createServer, type RequestListener, type Server } from 'node:http';
import type { Socket } from 'node:net';
import { EXIT } from './exit-codes.js';

export interface LocalServerHandle {
  /** Bind 127.0.0.1; port 0 asks the OS for a free port. Rejects with the listen error. */
  listen(port?: number): Promise<void>;
  /** Bound TCP port; 0 until `listen` resolves (or if no TCP port was bound). */
  port(): number;
  /** `127.0.0.1:<port>`: the only Host header a request to this server may carry. */
  host(): string;
  /** `http://127.0.0.1:<port>/`. */
  url(): string;
  /** Destroy tracked sockets and stop listening. Idempotent. */
  close(): Promise<void>;
}

/** Loopback-only HTTP server with tracked sockets; not listening until `listen()`. */
export function createLocalServer(handler: RequestListener): LocalServerHandle {
  const server: Server = createServer(handler);
  const sockets = new Set<Socket>();
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });
  const boundPort = (): number => {
    const address = server.address();
    if (address === null || typeof address === 'string') return 0;
    return address.port;
  };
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
  return {
    listen: async (port = 0) => {
      await new Promise<void>((resolveListen, rejectListen) => {
        server.once('error', rejectListen);
        server.listen(port, '127.0.0.1', () => {
          server.removeListener('error', rejectListen);
          resolveListen();
        });
      });
    },
    port: boundPort,
    host: () => `127.0.0.1:${boundPort()}`,
    url: () => `http://127.0.0.1:${boundPort()}/`,
    close,
  };
}

/** Close the server on SIGINT/SIGTERM and set `process.exitCode` (EXIT.OK, or EXIT.GENERIC if close rejects). */
export function closeOnSignal(server: { close(): Promise<void> }): void {
  const stop = (code: number): void => {
    void server.close().then(
      () => {
        process.exitCode = code;
      },
      () => {
        process.exitCode = EXIT.GENERIC;
      },
    );
  };
  process.once('SIGINT', () => stop(EXIT.OK));
  process.once('SIGTERM', () => stop(EXIT.OK));
}
