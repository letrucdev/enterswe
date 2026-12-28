import { Injectable, Logger } from '@nestjs/common';
import { ThrottlerGuard, type ThrottlerStorage } from '@nestjs/throttler';
import type { Caller } from '../auth/caller.ts';
import { SECOND_MS } from '../common/time.ts';
import { BusinessError } from '../error/business-error.ts';
import { RedisCommands } from '../redis/redis.module.ts';

type Hits = Awaited<ReturnType<ThrottlerStorage['increment']>>;

// #region script
/**
 * Keeps the time of each hit and looks back over the last `ttl` milliseconds. Redis runs a script as one step, so two
 * servers cannot both take the last free place. Returns the hits and how long until the oldest one is too old.
 */
const TAKE = `
  local time = redis.call('TIME')
  local now = time[1] * 1000 + math.floor(time[2] / 1000)
  local ttl = tonumber(ARGV[1])
  redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now - ttl)
  local hits = redis.call('ZCARD', KEYS[1])
  local allowed = hits < tonumber(ARGV[2])
  if allowed then
    redis.call('ZADD', KEYS[1], now, ARGV[3])
    redis.call('PEXPIRE', KEYS[1], ttl)
    hits = hits + 1
  end
  local oldest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
  return { allowed and 1 or 0, hits, oldest[2] + ttl - now }`;
// #endregion script

@Injectable()
export class BidThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(BidThrottlerStorage.name);
  /** Only used while Redis is away. */
  private readonly local = new Map<string, number[]>();

  constructor(private readonly redis: RedisCommands) {}

  async increment(key: string, ttl: number, limit: number): Promise<Hits> {
    try {
      const [allowed, hits, wait] = (await this.redis.eval(TAKE, 1, `throttle:${key}`, ttl, limit, crypto.randomUUID())) as [
        number,
        number,
        number,
      ];
      return toHits(allowed === 1, hits, wait);
    } catch (error) {
      this.logger.debug(`Counting in memory: ${error instanceof Error ? error.message : 'unknown'}`);
      return this.takeLocally(key, ttl, limit);
    }
  }

  /** Each server counts for itself, so the limit is looser. Better than refusing every bid. */
  private takeLocally(key: string, ttl: number, limit: number): Hits {
    const now = Date.now();
    for (const [other, hits] of this.local) {
      if (now - (hits.at(-1) ?? 0) >= ttl) {
        this.local.delete(other);
      }
    }
    const recent = (this.local.get(key) ?? []).filter((hit) => now - hit < ttl);
    const allowed = recent.length < limit;
    if (allowed) {
      recent.push(now);
    }
    this.local.set(key, recent);
    return toHits(allowed, recent.length, (recent[0] ?? now) + ttl - now);
  }
}

function toHits(allowed: boolean, totalHits: number, waitMs: number): Hits {
  const seconds = Math.max(1, Math.ceil(waitMs / SECOND_MS));
  return { totalHits, timeToExpire: seconds, isBlocked: !allowed, timeToBlockExpire: allowed ? 0 : seconds };
}

/** BR-16. Counts per person, not per address: a whole office can share one address. */
@Injectable()
export class BidThrottlerGuard extends ThrottlerGuard {
  protected override getTracker(request: { user: Caller }): Promise<string> {
    return Promise.resolve(request.user.id);
  }

  protected override throwThrottlingException(): Promise<void> {
    throw new BusinessError('TOO_MANY_REQUESTS');
  }
}
