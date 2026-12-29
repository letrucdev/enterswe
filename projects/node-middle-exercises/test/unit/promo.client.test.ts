import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { HttpClient, HttpClientModule } from '@nestjs/http-client';
import { ResilienceModule, ResilienceService } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PromoClient } from '../../src/promo/promo.client.ts';

const PROMOS = [{ code: 'MORNING', percent: 20 }];

let server: Server;
let client: PromoClient;
let answer: 'promos' | 'nonsense' | 'not found' | 'silence';
let requests: number;

beforeEach(async () => {
  requests = 0;
  answer = 'promos';
  server = createServer((_request, response) => {
    requests++;
    if (answer === 'not found') {
      response.writeHead(404).end();
    } else if (answer !== 'silence') {
      response.setHeader('content-type', 'application/json').end(JSON.stringify(answer === 'promos' ? PROMOS : { oops: 1 }));
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const testingModule = await Test.createTestingModule({
    imports: [HttpClientModule.register({ baseUrl }), ResilienceModule.forRoot({})],
  }).compile();
  client = new PromoClient(testingModule.get(HttpClient), testingModule.get(ResilienceService));
});

afterEach(() => {
  vi.useRealTimers();
  server.closeAllConnections();
  server.close();
});

test('a service that hangs costs 300 ms, and the last promotions stay', async () => {
  await expect(client.today()).resolves.toEqual(PROMOS);
  answer = 'silence';
  const started = performance.now();
  await expect(client.today()).resolves.toEqual(PROMOS);
  expect(performance.now() - started).toBeLessThan(1_000);
});

test('without any earlier answer there are no promotions', async () => {
  answer = 'nonsense';
  await expect(client.today()).resolves.toEqual([]);
});

async function call(times: number): Promise<void> {
  for (let n = 0; n < times; n++) {
    await client.today();
  }
}

test.each(['nonsense', 'not found'] as const)('after five failures (%s), the service is left alone', async (failure) => {
  answer = failure;
  await call(8);
  expect(requests).toBe(5);
});

test('twenty good calls before do not change that', async () => {
  await call(20);
  answer = 'nonsense';
  await call(8);
  expect(requests).toBe(25);
});

test('one good answer in between starts the count again', async () => {
  answer = 'nonsense';
  await call(4);
  answer = 'promos';
  await call(1);
  answer = 'nonsense';
  await call(8);
  expect(requests).toBe(10);
});

test('after five seconds, one good answer closes the breaker, and five failures open it again', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  answer = 'nonsense';
  await call(8);
  vi.advanceTimersByTime(5_000);
  answer = 'promos';
  await call(1);
  answer = 'nonsense';
  await call(8);
  expect(requests).toBe(11);
});
