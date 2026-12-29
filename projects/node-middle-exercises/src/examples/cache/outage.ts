import { Redis } from 'ioredis';

// #region main
// Nobody listens on this port, so it is as if Redis had stopped.
const redis = new Redis('redis://localhost:6390', {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 0,
  commandTimeout: 200,
});
redis.on('error', () => undefined);
await new Promise((resolve) => redis.once('error', resolve));

const menu = await redis.get('menu:today').catch(() => 'Asking the database instead of Redis');
console.log(menu);
// #endregion main

redis.disconnect();
