import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Writable } from 'node:stream';
import { type Options, pinoHttp } from 'pino-http';
import { expect, test } from 'vitest';
import { loggingOptions } from '../../src/config/logging.ts';

test('a request log has an id, but neither the token nor the signature', async () => {
  let log = '';
  const stream = new Writable({
    write(chunk: Buffer, _encoding, done) {
      log += chunk.toString();
      done();
    },
  });
  const logRequests = pinoHttp(loggingOptions('info').pinoHttp as Options, stream);
  const server = createServer((request, response) => {
    logRequests(request, response);
    response.end();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const response = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/offers`, {
    headers: { Authorization: 'Bearer secret-token', 'X-Signature': 'secret-signature' },
  });
  await expect.poll(() => log).toContain('/offers');
  server.close();
  expect(log).toContain(response.headers.get('x-request-id'));
  expect(log).not.toContain('secret');
});
