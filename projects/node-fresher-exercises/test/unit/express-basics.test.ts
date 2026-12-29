import request from 'supertest';
import { afterEach, expect, test, vi } from 'vitest';
import { app as asyncError } from '../../src/express/basics/async-error.ts';
import { app as drinkById } from '../../src/express/basics/drink-by-id.ts';
import { app as hello } from '../../src/express/basics/hello.ts';
import { app as middleware } from '../../src/express/basics/middleware.ts';
import { app as params } from '../../src/express/basics/params.ts';
import { app as router } from '../../src/express/basics/router.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

test('answers with JSON', async () => {
  const response = await request(hello).get('/api/drinks').expect(200);
  expect(response.text).toBe('[{"id":1,"name":"Iced black coffee"}]');
});

test('reads the path and the query as text', async () => {
  const response = await request(params).get('/api/tables/1?view=short').expect(200);
  expect(response.body).toEqual({ id: '1', view: 'short' });
  await request(params).get('/api/tables/9').expect(404);
});

test('logs, reads the body and answers 201', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  const response = await request(middleware).post('/api/orders').send({ drink: 'Iced black coffee' }).expect(201);
  expect(response.headers.location).toBe('/api/orders/7');
  expect(response.body).toEqual({ drink: 'Iced black coffee' });
  expect(log).toHaveBeenCalledWith('POST /api/orders');
});

test('routes below the prefix of the router', async () => {
  expect((await request(router).get('/api/drinks')).text).toBe('all drinks');
  expect((await request(router).get('/api/drinks/2')).text).toBe('drink number 2');
});

test('turns a rejected handler into a 500', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await request(asyncError).get('/api/stock').expect(500);
});

test('finds one drink, and counts them on a route registered first', async () => {
  expect((await request(drinkById).get('/api/drinks/count')).body).toEqual({ count: 1 });
  expect((await request(drinkById).get('/api/drinks/1')).body).toEqual({ id: 1, name: 'Iced black coffee' });
  await request(drinkById).get('/api/drinks/9').expect(404);
});
