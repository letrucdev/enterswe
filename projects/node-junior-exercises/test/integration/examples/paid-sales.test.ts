import { TypeOrmModule } from '@nestjs/typeorm';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { findPaidSales } from '../../../src/examples/queries/paid-sales.ts';
import { Sale } from '../../../src/sale/sale.entity.ts';
import { type Cafe, startCafe } from '../../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  cafe = await startCafe({ imports: [TypeOrmModule.forFeature([Sale])] });
  await cafe.dataSource.query(`
    INSERT INTO sale (status, total) VALUES
      ('PAID', 30000), ('UNPAID', 90000), ('PAID', 55000), ('PAID', 45000)`);
});

afterAll(() => cafe.app.close());

test('one page of the paid sales, and how many there are in all', async () => {
  expect(await findPaidSales(cafe.dataSource)).toEqual({ totals: [30000, 55000], count: 3 });
  expect(await findPaidSales(cafe.dataSource, 40000)).toEqual({ totals: [55000, 45000], count: 2 });
});
