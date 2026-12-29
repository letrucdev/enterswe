import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { ApiBasicsModule } from '../../src/api-basics/api-basics.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  // startCafe already installs the validation pipe, so the module's own one only matters outside tests.
  cafe = await startCafe({ imports: [ApiBasicsModule] });
  await cafe.dataSource.query(
    `INSERT INTO menu_item (name, price) VALUES ('Peach tea', 40000), ('White coffee', 45000), ('Black coffee', 25000)`,
  );
});

afterAll(() => cafe.app.close());

const http = () => request(cafe.app.getHttpServer() as Parameters<typeof request>[0]);

test('a list is cut into pages of a limited size, in a named order', async () => {
  const first = await http().get('/api/v1/drinks').expect(200);
  console.log(first.body);
  expect(first.body).toEqual({ names: ['Black coffee', 'Peach tea'], totalItems: 3 });
  const cheapest = await http().get('/api/v1/drinks?sort=CHEAPEST&page=1').expect(200);
  console.log(cheapest.body);
  expect(cheapest.body).toEqual({ names: ['White coffee'], totalItems: 3 });
  const tooBig = await http().get('/api/v1/drinks?size=1000000').expect(400);
  console.log(tooBig.body);
  await http().get('/api/v1/drinks?sort=price').expect(400);
});

test('POST adds again, PUT does not, a key makes POST safe to repeat', async () => {
  await http().post('/stamp-card').expect(200, { stamps: 1 });
  await http().post('/stamp-card').expect(200, { stamps: 2 });
  await http().put('/stamp-card').send({ stamps: 5 }).expect(200, { stamps: 5 });
  await http().put('/stamp-card').send({ stamps: 5 }).expect(200, { stamps: 5 });
  await http().post('/stamp-card/once').set('Idempotency-Key', 'k1').expect(200, { stamps: 6 });
  await http().post('/stamp-card/once').set('Idempotency-Key', 'k1').expect(200, { stamps: 6 });
  await http().post('/stamp-card/once').set('Idempotency-Key', 'k2').expect(200, { stamps: 7 });
});
