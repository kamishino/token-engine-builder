import assert from 'node:assert/strict';
import { once } from 'node:events';
import net from 'node:net';
import test from 'node:test';
import { createLocalServer } from '../src/shared/local-server.ts';

test('local server binds loopback, serves, destroys idle sockets, closes idempotently', async () => {
  const server = createLocalServer((req, res) => {
    res.end('ok');
  });
  assert.equal(server.port(), 0);
  await server.listen();
  assert.notEqual(server.port(), 0);
  assert.equal(server.url(), `http://127.0.0.1:${server.port()}/`);
  assert.equal(server.host(), `127.0.0.1:${server.port()}`);

  const res = await fetch(server.url());
  assert.equal(await res.text(), 'ok');

  const socket = net.connect(server.port(), '127.0.0.1');
  await once(socket, 'connect');
  const peerClosed = once(socket, 'close');
  await server.close();
  await peerClosed;
  await server.close();
});

test('a second listener on the same port rejects with EADDRINUSE', async () => {
  const first = createLocalServer((req, res) => {
    res.end('a');
  });
  await first.listen();
  try {
    const second = createLocalServer((req, res) => {
      res.end('b');
    });
    await assert.rejects(
      second.listen(first.port()),
      (error) => error.code === 'EADDRINUSE',
    );
  } finally {
    await first.close();
  }
});
