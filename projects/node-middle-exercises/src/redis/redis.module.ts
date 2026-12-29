import { Injectable, Module, type OnApplicationShutdown } from '@nestjs/common';
import { Redis } from 'ioredis';

/** Fails at once while Redis is away. Only for callers that can go on without it. */
@Injectable()
export class CacheRedis extends Redis implements OnApplicationShutdown {
  constructor() {
    super(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      commandTimeout: 200,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 0,
    });
    // Without a listener, ioredis prints every failed attempt to connect.
    this.on('error', () => undefined);
  }

  onApplicationShutdown(): void {
    this.disconnect();
  }
}

@Module({ providers: [CacheRedis], exports: [CacheRedis] })
export class RedisModule {}
