import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface SaleRow {
  id: number;
  soldAt: Date;
  total: number;
}

export interface HistoryPage {
  items: SaleRow[];
  /** Send it back as `after` to read on. Null on the last page. */
  next: number | null;
}

@Injectable()
export class SaleHistory {
  constructor(private readonly dataSource: DataSource) {}

  async read(size: number, after: number | null = null): Promise<HistoryPage> {
    const rows = await this.dataSource.query<SaleRow[]>(
      `SELECT id, sold_at AS "soldAt", total
       FROM sale
       ${after === null ? '' : 'WHERE (sold_at, id) < ((SELECT sold_at FROM sale WHERE id = $2), $2)'}
       ORDER BY sold_at DESC, id DESC
       LIMIT $1`,
      after === null ? [size + 1] : [size + 1, after],
    );
    // One row more than asked tells whether another page exists.
    const items = rows.slice(0, size);
    return { items, next: rows.length > size ? items.at(-1)!.id : null };
  }
}
