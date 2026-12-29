import request from 'supertest';
import { afterEach, expect, test, vi } from 'vitest';
import { app as brokenApp } from '../../src/errors/tour/first-handler.ts';
import { app as orderApp } from '../../src/errors/tour/order-app.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

// #region hidden
test('the client does not see the message of an unexpected error', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const response = await request(brokenApp).get('/stock/latte');

  expect(response.status).toBe(500);
  expect(response.body).toEqual({ detail: 'Something went wrong' });
  expect(log).toHaveBeenCalledOnce();
});
// #endregion hidden

test('a sold out drink is a 409 with its own code', async () => {
  const response = await request(orderApp).post('/orders/latte');

  expect(response.status).toBe(409);
  expect(response.type).toBe('application/problem+json');
  expect(response.body).toEqual({ status: 409, code: 'SOLD_OUT', detail: 'latte is sold out' });
});
