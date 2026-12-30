import type { Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { stringify } from 'csv-stringify';

export interface Sale {
  id: number;
  drink: string;
  amount: number;
}

/** Writes the sales as compressed CSV. Reads the next sales only when the destination can take more. */
export async function exportSales(sales: AsyncIterable<Sale>, destination: Writable): Promise<void> {
  const csv = stringify({ header: true, columns: ['id', 'drink', 'amount'], escape_formulas: true });
  await pipeline(sales, csv, createGzip(), destination);
}
