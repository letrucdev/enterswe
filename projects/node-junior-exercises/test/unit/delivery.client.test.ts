import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { HttpClient, HttpClientModule } from '@nestjs/http-client';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { DeliveryClient, DistrictNotServedError } from '../../src/delivery/delivery.client.ts';

let server: Server;
let client: DeliveryClient;
let answers: { status: number; body?: object }[];
let urls: (string | undefined)[];

beforeEach(async () => {
  urls = [];
  server = createServer((req, res) => {
    urls.push(req.url);
    const { status, body } = answers.shift()!;
    res.writeHead(status, { 'content-type': 'application/json' }).end(body && JSON.stringify(body));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const testingModule = await Test.createTestingModule({
    imports: [
      HttpClientModule.register({
        baseUrl: `http://127.0.0.1:${port}`,
        timeout: '1s',
        retry: { attempts: 3, backoff: { delay: '1ms' } },
      }),
    ],
  }).compile();
  client = new DeliveryClient(testingModule.get(HttpClient));
});

afterEach(() => {
  server.closeAllConnections();
  server.close();
});

test('two failures, then an answer', async () => {
  answers = [{ status: 503 }, { status: 503 }, { status: 200, body: { fee: 15_000 } }];
  expect(await client.quote('District 3 & 4')).toBe(15_000);
  expect(urls).toHaveLength(3);
  expect(new URL(urls[0]!, 'http://x').searchParams.get('district')).toBe('District 3 & 4');
});

test('gives up after three failures', async () => {
  answers = [{ status: 503 }, { status: 503 }, { status: 503 }];
  await expect(client.quote('District 3')).rejects.toMatchObject({ status: 503 });
  expect(urls).toHaveLength(3);
});

test('a district without delivery is not asked twice', async () => {
  answers = [{ status: 404 }];
  await expect(client.quote('Can Gio')).rejects.toThrow(DistrictNotServedError);
  expect(urls).toHaveLength(1);
});

test('an answer without a fee is an error, not undefined', async () => {
  answers = [{ status: 200, body: { price: 15_000 } }];
  await expect(client.quote('District 3')).rejects.toThrow('fee');
});
