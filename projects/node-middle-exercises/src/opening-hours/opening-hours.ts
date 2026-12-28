import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CacheRedis } from '../redis/redis.module.ts';

export interface Hours {
  opens: string;
  closes: string;
}

const KNOWN_SECONDS = 600;
/** Short: a branch that opens today must not stay unknown for long. */
const UNKNOWN_SECONDS = 30;

const keyOf = (branchId: number) => `opening-hours:${branchId}`;

@Injectable()
export class OpeningHours {
  constructor(
    private readonly redis: CacheRedis,
    private readonly dataSource: DataSource,
  ) {}

  /** @returns null for a branch that does not exist. That answer is kept too, as the text `null`. */
  async find(branchId: number): Promise<Hours | null> {
    const cached = await this.redis.get(keyOf(branchId)).catch(() => null);
    if (cached !== null) {
      return JSON.parse(cached) as Hours | null;
    }
    const [hours = null] = await this.dataSource.query<Hours[]>(
      'SELECT opens::text, closes::text FROM branch_hours WHERE branch_id = $1',
      [branchId],
    );
    const seconds = hours ? KNOWN_SECONDS : UNKNOWN_SECONDS;
    await this.redis.set(keyOf(branchId), JSON.stringify(hours), 'EX', seconds).catch(() => undefined);
    return hours;
  }

  async change(branchId: number, { opens, closes }: Hours): Promise<void> {
    await this.dataSource.query(
      `INSERT INTO branch_hours (branch_id, opens, closes) VALUES ($1, $2, $3)
       ON CONFLICT (branch_id) DO UPDATE SET opens = excluded.opens, closes = excluded.closes`,
      [branchId, opens, closes],
    );
    await this.redis.del(keyOf(branchId)).catch(() => undefined);
  }
}
