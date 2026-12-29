import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { text } from 'node:stream/consumers';
import { setTimeout as sleep } from 'node:timers/promises';
import { HttpClient, HttpClientModule, HttpResponseError, HttpTimeoutError } from '@nestjs/http-client';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { ClinicCalendar } from '../../src/common/clinic-calendar.ts';
import { HttpReminderGateway } from '../../src/reminder/http-reminder.gateway.ts';

/** Talks to a real HTTP server, because a timeout cannot be seen with a mocked client. */
const reminder = { appointmentId: 7, version: 1, email: 'patient@example.com', startsAt: new Date('2027-03-02T02:00:00Z') };

let server: Server;
let gateway: HttpReminderGateway;
let statuses: number[];
let delayMs: number;
let received: { key: unknown; body: unknown }[];

beforeEach(async () => {
  statuses = [];
  delayMs = 0;
  received = [];
  server = createServer((req, res) => {
    void (async () => {
      received.push({ key: req.headers['idempotency-key'], body: JSON.parse(await text(req)) });
      await sleep(delayMs);
      res.writeHead(statuses.shift() ?? 202).end();
    })();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const testingModule = await Test.createTestingModule({
    imports: [HttpClientModule.register({ baseUrl: `http://127.0.0.1:${port}`, timeout: '200ms' })],
  }).compile();
  gateway = new HttpReminderGateway(testingModule.get(HttpClient), new ClinicCalendar({ now: () => new Date() }));
});

afterEach(() => {
  server.closeAllConnections();
  server.close();
});

test('sends the time at the clinic', async () => {
  await gateway.send(reminder);
  expect(received).toEqual([
    {
      key: 'appointment-7-1803952800',
      body: { to: 'patient@example.com', text: 'You have an appointment at 09:00 on 02/03/2027' },
    },
  ]);
});

// #region tests
test('repeats after a server error, with the same key', async () => {
  statuses = [503, 503];
  await gateway.send(reminder);
  expect(received.map(({ key }) => key)).toEqual(Array(3).fill('appointment-7-1803952800'));
});

test('does not repeat what would fail the same way again', async () => {
  statuses = [400];
  await expect(gateway.send(reminder)).rejects.toThrow(HttpResponseError);
  expect(received).toHaveLength(1);
});

test('gives up on a slow server', async () => {
  delayMs = 2_000;
  await expect(gateway.send(reminder)).rejects.toThrow(HttpTimeoutError);
  expect(received).toHaveLength(3);
});
// #endregion tests
