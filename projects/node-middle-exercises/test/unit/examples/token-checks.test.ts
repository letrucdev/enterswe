import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { io, type Socket } from 'socket.io-client';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { WhoAmIModule } from '../../../src/examples/oidc/who-am-i.ts';
import { BellGateway } from '../../../src/examples/websocket/bell.gateway.ts';
import { identity, type TokenOptions } from '../../support/identity-provider.ts';

const apps: INestApplication[] = [];
const sockets: Socket[] = [];

/** @param issuer whose tokens the application accepts */
async function start(issuer: string): Promise<INestApplication> {
  process.env.OIDC_ISSUER = issuer;
  const module = await Test.createTestingModule({ imports: [WhoAmIModule], providers: [BellGateway] }).compile();
  const app = module.createNestApplication({ logger: false });
  apps.push(app);
  await app.listen(0, '127.0.0.1');
  return app;
}

let cafe: INestApplication;
beforeAll(async () => {
  cafe = await start(identity.issuer);
});
afterAll(async () => {
  sockets.forEach((socket) => socket.disconnect());
  await Promise.all(apps.map((app) => app.close()));
});

const ask = (app: INestApplication, token: string) =>
  request(app.getHttpServer() as App)
    .get('/me')
    .set('Authorization', `Bearer ${token}`);

const tokenOf = (options?: TokenOptions) => identity.token('user-7', { username: 'lan', ...options });

test('a good token tells who is calling', async () => {
  const { body } = await ask(cafe, tokenOf()).expect(200);
  expect(body).toEqual({ id: 'user-7', username: 'lan' });
});

test('a changed payload does not fit the signature', async () => {
  const [header, , signature] = tokenOf().split('.');
  const [, payload] = identity.token('user-8').split('.');
  await ask(cafe, [header, payload, signature].join('.')).expect(401);
});

test('an expired token is refused', () => ask(cafe, tokenOf({ lifetimeSeconds: -120 })).expect(401));

test('a token for another application is refused', () => ask(cafe, tokenOf({ audience: 'payroll' })).expect(401));

test('a token of another issuer is refused', async () => {
  const other = await start(identity.issuer.replace('cafe', 'office'));
  await ask(other, tokenOf()).expect(401);
});

test('the guard stops a message without a token, but not somebody who only listens', async () => {
  const { port } = (cafe.getHttpServer() as Server).address() as AddressInfo;
  const socket = io(`http://127.0.0.1:${port}`, { transports: ['websocket'] });
  sockets.push(socket);
  const heard: unknown[] = [];
  socket.on('news', (text) => heard.push(text));
  const refused = new Promise((resolve) => socket.once('exception', resolve));
  socket.emit('follow', 12);
  await expect(refused).resolves.toMatchObject({ status: 'error', message: 'Unauthorized' });
  cafe.get(BellGateway).announce('Buy one, get one free');
  await expect.poll(() => heard).toEqual(['Buy one, get one free']);
  expect(socket.connected).toBe(true);
});
