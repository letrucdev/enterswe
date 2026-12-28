import 'reflect-metadata';
import { createServer, type IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { HttpClient, HttpClientModule } from '@nestjs/http-client';
import { Logger } from '@nestjs/common';
import { ResilienceModule, ResilienceService } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import { afterEach, expect, test } from 'vitest';
import { HttpPaymentGateway } from '../../src/payment/payment-gateway.ts';

Logger.overrideLogger(false);

const REQUEST = { reference: 'deposit-1', amount: 100_000, payBefore: new Date('2027-01-15T13:00:00Z') };
const SESSION = { paymentRef: 'ref-1', payUrl: 'https://pay.example.com/1' };

const received: IncomingMessage[] = [];
const bodies: unknown[] = [];
let status = 200;
let answer: object = SESSION;
const server = createServer((request, response) => {
  received.push(request);
  let text = '';
  request.on('data', (chunk: Buffer) => (text += chunk.toString()));
  request.on('end', () => {
    bodies.push(JSON.parse(text));
    response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(answer));
  });
});

async function connect(): Promise<HttpPaymentGateway> {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const testingModule = await Test.createTestingModule({
    imports: [HttpClientModule.register({ baseUrl }), ResilienceModule.forRoot({})],
  }).compile();
  return new HttpPaymentGateway(testingModule.get(HttpClient), testingModule.get(ResilienceService));
}

afterEach(() => {
  server.close();
  received.length = 0;
  bodies.length = 0;
  status = 200;
  answer = SESSION;
});

test('sends the idempotency key', async () => {
  const gateway = await connect();
  await expect(gateway.openSession(REQUEST, 'session-1')).resolves.toEqual(SESSION);
  expect(received[0]?.headers['idempotency-key']).toBe('session-1');
});

test('asks for a refund with its own key', async () => {
  const gateway = await connect();
  await gateway.refund({ paymentRef: 'ref-1', amount: 100_000 }, 'refund-7');
  expect(received[0]).toMatchObject({ method: 'POST', url: '/refunds' });
  expect(received[0]?.headers['idempotency-key']).toBe('refund-7');
  expect(bodies).toEqual([{ paymentRef: 'ref-1', amount: 100_000 }]);
});

test('an answer without a link counts as a failure of the gateway', async () => {
  const gateway = await connect();
  answer = {};
  await expect(gateway.openSession(REQUEST, 'session-1')).rejects.toMatchObject({ code: 'PAYMENT_UNAVAILABLE' });
});

test('AC-28: stops calling a gateway that keeps failing', async () => {
  const gateway = await connect();
  status = 500;
  for (let call = 0; call < 20; call++) {
    await expect(gateway.openSession(REQUEST, 'session-1')).rejects.toMatchObject({ code: 'PAYMENT_UNAVAILABLE' });
  }
  expect(received).toHaveLength(5);
});
