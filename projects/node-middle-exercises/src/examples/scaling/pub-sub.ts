import { setTimeout } from 'node:timers/promises';
import { Redis } from 'ioredis';

const url = process.env.REDIS_URL ?? 'redis://localhost:6379';

// #region main
const publisher = new Redis(url);
const subscriber = new Redis(url);
subscriber.on('message', (_channel, text) => console.log('Received:', text));

console.log('Receivers:', await publisher.publish('bell', 'Order 11 is ready'));
await subscriber.subscribe('bell');
console.log('Receivers:', await publisher.publish('bell', 'Order 12 is ready'));
// #endregion main

await setTimeout(200);
publisher.disconnect();
subscriber.disconnect();
