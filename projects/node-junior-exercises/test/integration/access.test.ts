import { TokenService } from '@nestjs/authentication';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AccessModule } from '../../src/access/access.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  cafe = await startCafe({ imports: [AccessModule] });
  await cafe.dataSource.query(
    'CREATE TABLE order_slip (id INTEGER PRIMARY KEY, taken_by VARCHAR(50) NOT NULL, drink VARCHAR(80) NOT NULL)',
  );
  await cafe.dataSource.query(`INSERT INTO order_slip VALUES (7, 'an', 'White coffee'), (8, 'chi', 'Peach tea')`);
});

afterAll(() => cafe.app.close());

const get = async (name: string | null, path: string) => {
  const call = request(cafe.app.getHttpServer() as Parameters<typeof request>[0]).get(path);
  if (name) {
    const { accessToken } = await cafe.app.get(TokenService).issue(name);
    void call.set('Authorization', `Bearer ${accessToken}`);
  }
  return call;
};

test('only a manager reads the report', async () => {
  expect((await get(null, '/reports/sales')).status).toBe(401);
  expect((await get('an', '/reports/sales')).status).toBe(403);
  const allowed = await get('binh', '/reports/sales');
  expect([allowed.status, allowed.body]).toEqual([200, { total: 1_250_000 }]);
});

test('the slip of someone else looks like a missing one', async () => {
  const own = await get('an', '/slips/7');
  const other = await get('an', '/slips/8');
  const missing = await get('an', '/slips/99');
  console.log(own.body, other.status, other.body);
  expect(own.body).toEqual({ id: 7, takenBy: 'an', drink: 'White coffee' });
  expect(other.status).toBe(404);
  expect(other.body).toEqual(missing.body);
});
