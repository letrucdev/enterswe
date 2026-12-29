import { setTimeout } from 'node:timers/promises';
import { Redis } from 'ioredis';
import type { Server } from 'socket.io';
import { io } from 'socket.io-client';
import { openBell, ring } from '../websocket/bell.ts';

const url = process.env.REDIS_URL ?? 'redis://localhost:6379';

// #region relay
/** Every server listens to Redis, and rings for its own people. */
async function listen(server: Server): Promise<Redis> {
  const subscriber = new Redis(url);
  subscriber.on('message', (_channel, orderId) => ring(server, Number(orderId)));
  await subscriber.subscribe('ready');
  return subscriber;
}
// #endregion relay

const servers = [openBell(3221), openBell(3222)];
const subscribers = await Promise.all(servers.map(listen));
const publisher = new Redis(url);
const an = io('http://localhost:3221');
const binh = io('http://localhost:3222');
an.on('order', (text) => console.log('An received:', text));
await an.emitWithAck('follow', 12);
await binh.emitWithAck('follow', 12);
binh.on('order', (text) => console.log('Binh received:', text));

await publisher.publish('ready', '12');

await setTimeout(200);
an.disconnect();
binh.disconnect();
[publisher, ...subscribers].forEach((redis) => redis.disconnect());
await Promise.all(servers.map((server) => server.close()));
