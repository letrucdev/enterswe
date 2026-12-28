import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { HttpClient, HttpClientModule } from '@nestjs/http-client';
import { ResilienceModule, ResilienceService } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { PromoClient } from '../../src/promo/promo.client.ts';

const PROMOS = [{ code: 'SANG', percent: 20 }];

let server: Server;
let client: PromoClient;
let answer: 'promos' | 'nonsense' | 'silence';
let requests: number;

beforeEach(async () => {
  requests = 0;
  answer = 'promos';
  server = createServer((_request, response) => {
    requests++;
    if (answer !== 'silence') {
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

test('after five failures, the service is left alone', async () => {
  answer = 'nonsense';
  for (let call = 0; call < 8; call++) {
    await client.today();
  }
  expect(requests).toBe(5);
});
