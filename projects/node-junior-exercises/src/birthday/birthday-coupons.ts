import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { CAFE_TIME_ZONE, Clock } from '../common/clock.ts';

const EVERY_DAY_AT_8 = '0 0 8 * * *';

@Injectable()
export class BirthdayCoupons {
  /** Starts at the start of the application, so a fresh one does not raise an alarm. */
  lastRunAt: Date;

  constructor(
    private readonly dataSource: DataSource,
    private readonly clock: Clock,
  ) {
    this.lastRunAt = clock.now();
  }

  // #region give
  /** The primary key (customer_id, year) decides who already has a coupon, not a check in TypeScript. */
  @Cron(EVERY_DAY_AT_8, { timeZone: CAFE_TIME_ZONE })
  async giveToday(): Promise<number> {
    const { year, month, day } = this.clock.today();
    const given = await this.dataSource.query<unknown[]>(
      `INSERT INTO birthday_coupon (customer_id, year)
       SELECT id, $1
       FROM customer
       WHERE extract(MONTH FROM birthday) = $2 AND extract(DAY FROM birthday) = $3
       ON CONFLICT DO NOTHING
       RETURNING customer_id`,
      [year, month, day],
    );
    this.lastRunAt = this.clock.now();
    return given.length;
  }
  // #endregion give
}
