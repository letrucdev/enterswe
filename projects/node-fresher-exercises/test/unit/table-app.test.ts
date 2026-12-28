import request from 'supertest';
import { beforeEach, expect, test } from 'vitest';
import { createTableApp } from '../../src/express/table-app.ts';

let app: ReturnType<typeof createTableApp>;

beforeEach(() => {
  app = createTableApp([
    { id: 1, seats: 2, occupied: false },
    { id: 2, seats: 4, occupied: false },
    { id: 3, seats: 6, occupied: true },
  ]);
});

test('lists the free tables with enough seats', async () => {
  const response = await request(app).get('/api/tables?guests=3').expect(200);
  expect(response.body).toEqual([{ id: 2, seats: 4, occupied: false }]);
});

test('changes the occupancy, with the same result when it is repeated', async () => {
  for (let i = 0; i < 2; i++) {
    const response = await request(app).put('/api/tables/2/occupancy').send({ occupied: true }).expect(200);
    expect(response.body).toEqual({ id: 2, seats: 4, occupied: true });
  }
  expect((await request(app).get('/api/tables?guests=3')).body).toEqual([]);
});

test('answers 404 for an unknown table', async () => {
  await request(app).get('/api/tables/9').expect(404);
  await request(app).put('/api/tables/9/occupancy').send({ occupied: true }).expect(404);
});
