import { setTimeout } from 'node:timers/promises';
import { Redis } from 'ioredis';

const url = process.env.REDIS_URL ?? 'redis://localhost:6379';

// #region main
const publisher = new Redis(url);
const subscriber = new Redis(url);
subscriber.on('message', (_channel, text) => console.log('Nhận:', text));

console.log('Số nơi nhận:', await publisher.publish('bell', 'Đơn 11 đã xong'));
await subscriber.subscribe('bell');
console.log('Số nơi nhận:', await publisher.publish('bell', 'Đơn 12 đã xong'));
// #endregion main

await setTimeout(200);
publisher.disconnect();
subscriber.disconnect();
