import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { SaleHistory } from '../../src/sale/sale-history.ts';
import { SaleController } from '../../src/sale/sale.controller.ts';
import { Sale } from '../../src/sale/sale.entity.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  cafe = await startCafe({
    imports: [TypeOrmModule.forFeature([Sale])],
    controllers: [SaleController],
    providers: [SaleHistory],
  });
});

afterAll(() => cafe.app.close());

beforeEach(async () => {
  await cafe.dataSource.query('TRUNCATE sale RESTART IDENTITY');
});

const http = () => request(cafe.app.getHttpServer() as Parameters<typeof request>[0]);

// #region list
test('lists by a named order, with ties in a fixed place', async () => {
  await cafe.dataSource.query(`
    INSERT INTO sale (sold_at, status, total) VALUES
      ('2027-03-01T01:00Z', 'PAID', 30000), ('2027-03-01T03:00Z', 'PAID', 30000), ('2027-03-01T02:00Z', 'UNPAID', 90000)`);
  const list = async (query: string) => {
    const { body } = await http().get(`/sales?${query}`).expect(200);
    return body as { items: { id: number }[]; totalItems: number; totalPages: number };
  };
  const ids = async (query: string) => (await list(query)).items.map(({ id }) => id);

  expect(await ids('')).toEqual([2, 3, 1]);
  expect(await ids('sort=HIGHEST_TOTAL')).toEqual([3, 2, 1]);
  expect(await ids('status=PAID')).toEqual([2, 1]);
  expect(await list('size=2&page=1')).toMatchObject({ items: [{ id: 1 }], totalItems: 3, totalPages: 2 });
  for (const query of ['sort=total', 'size=101', 'size=0', 'page=-1', 'status=OPEN']) {
    await http().get(`/sales?${query}`).expect(400);
  }
});
// #endregion list

// #region history
test('reads every sale once, even when several share a time or arrive meanwhile', async () => {
  // Sales 3 and 4 share a time and sit on both sides of a page break. The others differ by
  // microseconds, which a JavaScript Date cannot hold.
  await cafe.dataSource.query(`
    INSERT INTO sale (sold_at, total) VALUES
      ('2027-03-01T01:00:00Z', 1), ('2027-03-01T02:00:00.000001Z', 1), ('2027-03-01T02:00:00.000002Z', 1),
      ('2027-03-01T02:00:00.000002Z', 1), ('2027-03-01T02:00:00.000003Z', 1)`);
  const history = cafe.app.get(SaleHistory);

  const first = await history.read(2);
  await cafe.dataSource.query(`INSERT INTO sale (sold_at, total) VALUES ('2027-03-01T04:00:00Z', 1)`);
  const second = await history.read(2, first.next);
  const third = await history.read(2, second.next);

  const ids = [first, second, third].map(({ items }) => items.map(({ id }) => id));
  expect(ids).toEqual([[5, 4], [3, 2], [1]]);
  expect(third.next).toBeNull();
});
// #endregion history
