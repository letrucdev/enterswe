import type { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { Redis } from 'ioredis';
import type { Server, ServerOptions } from 'socket.io';
import type { Env } from '../config/env.ts';
import { logOutages } from '../redis/redis.module.ts';

// #region publisher
/**
 * The adapter does not wait for `publish()` and does not catch its error. While Redis is away, that unhandled error
 * would end the process. The message is dropped instead: watchers on this server still get it, the others catch up
 * with their next one.
 */
class LossyPublisher extends Redis {
  override publish(channel: string | Buffer, message: string | Buffer): Promise<number> {
    return super.publish(channel, message).catch(() => 0);
  }
}
// #endregion publisher

// #region adapter
/** Passes every broadcast on to the other servers through Redis. Their users may watch the same auction. */
export class RedisIoAdapter extends IoAdapter {
  private readonly publisher: Redis;
  private readonly subscriber: Redis;

  constructor(app: INestApplicationContext) {
    super(app);
    const url = app.get<ConfigService<Env, true>>(ConfigService).get('REDIS_URL', { infer: true });
    this.publisher = new LossyPublisher(url, { enableOfflineQueue: false });
    // Subscribes again by itself once Redis is back, however long that takes.
    this.subscriber = new Redis(url, { maxRetriesPerRequest: null });
    logOutages(this.publisher, 'socket.io publisher');
    logOutages(this.subscriber, 'socket.io subscriber');
  }

  override createIOServer(port: number, options?: ServerOptions): Server {
    const server = super.createIOServer(port, options);
    server.adapter(createAdapter(this.publisher, this.subscriber));
    return server;
  }

  override async dispose(): Promise<void> {
    await super.dispose();
    await Promise.all([this.publisher, this.subscriber].map(leave));
  }
}
// #endregion adapter

/** `quit()` lets the commands before it finish, but without a connection it would wait for one. */
async function leave(redis: Redis): Promise<void> {
  if (redis.status === 'ready') {
    await redis.quit().catch(() => undefined);
  }
  redis.disconnect();
}
