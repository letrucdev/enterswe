import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { io, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { CafeAuthModule } from '../../src/auth/cafe-auth.ts';
import { Order } from '../../src/ordering/index.ts';
import { PickupGateway, PickupModule } from '../../src/pickup/pickup.gateway.ts';
import { type Cafe, placeOrder, startCafe } from '../support/cafe.ts';
import { identity } from '../support/identity-provider.ts';

let cafe: Cafe;
let url: string;
const sockets: Socket[] = [];
beforeAll(async () => {
  process.env.OIDC_ISSUER = identity.issuer;
  cafe = await startCafe({ imports: [CafeAuthModule, PickupModule] });
  await cafe.app.listen(0, '127.0.0.1');
  url = `http://127.0.0.1:${((cafe.app.getHttpServer() as Server).address() as AddressInfo).port}`;
});
afterAll(async () => {
  sockets.forEach((socket) => socket.disconnect());
  await cafe?.app.close();
});

function connect(token?: string) {
  const socket = io(url, { transports: ['websocket'], extraHeaders: token ? { Authorization: `Bearer ${token}` } : {} });
  const received: unknown[] = [];
  socket.on('order', (message) => received.push(message));
  sockets.push(socket);
  return { socket, received };
}

const announce = (id: number) =>
  cafe.app.get(PickupGateway).sendStatus(Object.assign(new Order(), { id, status: 'READY' }));

test('the owner hears when the drink is ready', async () => {
  const order = await placeOrder(cafe.dataSource, 'lan');
  const { socket, received } = connect(identity.token('lan'));
  await expect(socket.emitWithAck('follow', { orderId: order })).resolves.toEqual({ ok: true, status: 'PLACED' });
  announce(order);
  await expect.poll(() => received).toEqual([{ orderId: order, status: 'READY' }]);
});

test('an order of somebody else looks as if it did not exist', async () => {
  const order = await placeOrder(cafe.dataSource, 'lan');
  const { socket, received } = connect(identity.token('minh'));
  await expect(socket.emitWithAck('follow', { orderId: order })).resolves.toEqual({ ok: false, code: 'ORDER_NOT_FOUND' });
  announce(order);
  // An answer after the announcement proves that the message would have been here by now.
  await expect(socket.emitWithAck('follow', {})).resolves.toEqual({ ok: false, code: 'VALIDATION_FAILED' });
  expect(received).toEqual([]);
});

test('without a token, the connection is closed', async () => {
  const { socket } = connect();
  await expect(new Promise((resolve) => socket.once('disconnect', resolve))).resolves.toBe('io server disconnect');
});
