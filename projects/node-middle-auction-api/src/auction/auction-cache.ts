import { Injectable, Logger } from '@nestjs/common';
import { RedisCommands } from '../redis/redis.module.ts';
import type { AuctionResponse } from './auction.responses.ts';

const TTL_SECONDS = 5;

const keyOf = (id: number) => `auction:${id}`;

/** Only for showing an auction. Nothing decides by what is in here. */
@Injectable()
export class AuctionCache {
  private readonly logger = new Logger(AuctionCache.name);
  private readonly loading = new Map<number, Promise<AuctionResponse>>();

  constructor(private readonly redis: RedisCommands) {}

  // #region get
  /** When an entry runs out while many people read it, one request asks the database and the others wait for it. */
  get(id: number, load: () => Promise<AuctionResponse>): Promise<AuctionResponse> {
    const running = this.loading.get(id);
    if (running) {
      return running;
    }
    const reading = this.read(id, load).finally(() => this.loading.delete(id));
    this.loading.set(id, reading);
    return reading;
  }

  private async read(id: number, load: () => Promise<AuctionResponse>): Promise<AuctionResponse> {
    const cached = await this.orElse(() => this.redis.get(keyOf(id)), null);
    if (cached !== null) {
      return JSON.parse(cached) as AuctionResponse;
    }
    const auction = await load();
    await this.orElse(() => this.redis.set(keyOf(id), JSON.stringify(auction), 'EX', TTL_SECONDS), null);
    return auction;
  }
  // #endregion get

  /**
   * A request that read the old row can still store it right after this. The short life of an entry limits how long
   * that shows.
   */
  async drop(id: number): Promise<void> {
    this.loading.delete(id);
    await this.orElse(() => this.redis.del(keyOf(id)), 0);
  }

  /** Without Redis the application is slower, not broken. */
  private async orElse<T>(command: () => Promise<T>, fallback: T): Promise<T> {
    try {
      return await command();
    } catch (error) {
      this.logger.debug(`Cache skipped: ${error instanceof Error ? error.message : 'unknown'}`);
      return fallback;
    }
  }
}
