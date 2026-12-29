import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');

// #region read
async function readMenu(): Promise<string> {
  const cached = await redis.get('menu:today');
  if (cached !== null) {
    return cached;
  }
  const menu = await askDatabase();
  await redis.set('menu:today', menu, 'EX', 60);
  return menu;
}
// #endregion read

/** Stands in for a query. */
function askDatabase(): Promise<string> {
  console.log('Asking the database');
  return Promise.resolve('Salt coffee');
}

await redis.del('menu:today');
console.log(await readMenu());
console.log(await readMenu());

await redis.del('menu:today');
redis.disconnect();
