import { Redis } from 'ioredis';

// #region main
// Nobody listens on this port, so it is as if Redis had stopped.
const redis = new Redis('redis://localhost:6390', {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 0,
  commandTimeout: 200,
});
redis.on('error', () => undefined);

const menu = await redis.get('menu:today').catch(() => 'Hỏi database thay cho Redis');
console.log(menu);
// #endregion main

redis.disconnect();
