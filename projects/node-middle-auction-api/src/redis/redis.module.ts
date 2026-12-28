import { Global, Injectable, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import type { Env } from '../config/env.ts';

const COMMAND_TIMEOUT_MS = 200;

// #region clients
/**
 * Commands fail at once while Redis is away, because their callers have another way to go on. BullMQ and the
 * Socket.IO adapter want the opposite and open their own connections.
 */
@Injectable()
export class RedisCommands extends Redis implements OnApplicationShutdown {
  constructor(config: ConfigService<Env, true>) {
    super(config.get('REDIS_URL', { infer: true }), {
      commandTimeout: COMMAND_TIMEOUT_MS,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 0,
    });
    logOutages(this, 'commands');
  }

  onApplicationShutdown(): void {
    this.disconnect();
  }
}

/** Without a listener, the first error event would end the process. One line per outage, not one per attempt. */
export function logOutages(redis: Redis, name: string): void {
  const logger = new Logger('Redis');
  let down = false;
  redis.on('error', (error: Error) => {
    if (!down) {
      logger.warn(`Connection "${name}" lost: ${error.message}`);
    }
    down = true;
  });
  redis.on('ready', () => (down = false));
}
// #endregion clients

@Global()
@Module({ providers: [RedisCommands], exports: [RedisCommands] })
export class RedisModule {}
