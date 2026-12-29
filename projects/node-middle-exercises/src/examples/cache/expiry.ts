import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');

// #region main
await redis.set('menu:today', 'Cà phê muối', 'EX', 60);
console.log(await redis.get('menu:today'));
console.log(await redis.ttl('menu:today'));

await redis.del('menu:today');
console.log(await redis.get('menu:today'));
// #endregion main

redis.disconnect();
