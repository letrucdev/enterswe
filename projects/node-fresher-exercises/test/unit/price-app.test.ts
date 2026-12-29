import request from 'supertest';
import { expect, test, vi } from 'vitest';
import { createPriceApp } from '../../src/testing/tour/price-app.ts';

// #region web
test('answers with the price of the drink that was asked for', async () => {
  const findPrice = vi.fn().mockResolvedValue(25_000);

  const response = await request(createPriceApp(findPrice)).get('/prices/latte');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ price: 25_000 });
  expect(findPrice).toHaveBeenCalledWith('latte');
});
// #endregion web

test('answers 404 for an unknown drink', async () => {
  const findPrice = vi.fn().mockResolvedValue(undefined);
  await request(createPriceApp(findPrice)).get('/prices/tea').expect(404);
});
