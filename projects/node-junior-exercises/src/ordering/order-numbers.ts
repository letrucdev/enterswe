import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Clock } from '../common/clock.ts';

// #region contract
/** Gives the next number of the day: 1, 2, 3... A class, because an interface does not exist at runtime. */
export abstract class OrderNumbers {
  abstract next(): Promise<number>;
}
// #endregion contract

// #region memory
@Injectable()
export class InMemoryOrderNumbers extends OrderNumbers {
  private day = '';
  private last = 0;

  constructor(private readonly clock: Clock) {
    super();
  }

  next(): Promise<number> {
    const today = this.clock.today().toString();
    if (today !== this.day) {
      this.day = today;
      this.last = 0;
    }
    return Promise.resolve(++this.last);
  }
}
// #endregion memory

// #region database
@Injectable()
export class DatabaseOrderNumbers extends OrderNumbers {
  constructor(
    private readonly dataSource: DataSource,
    private readonly clock: Clock,
  ) {
    super();
  }

  async next(): Promise<number> {
    const [row] = await this.dataSource.query<{ last_number: number }[]>(
      `INSERT INTO daily_order_number (day, last_number) VALUES ($1, 1)
       ON CONFLICT (day) DO UPDATE SET last_number = daily_order_number.last_number + 1
       RETURNING last_number`,
      [this.clock.today().toString()],
    );
    return row!.last_number;
  }
}
// #endregion database
