import { afterAll, beforeAll, expect, test } from 'vitest';
import type { DataSource } from 'typeorm';
import { Category, Drink } from '../../src/typeorm/entities.ts';
import { createDataSource } from '../../src/typeorm/data-source.ts';
import { countDrinks, findCheapDrinks, findHighestPrices, readCategoryOfDrink, renameCategory } from '../../src/typeorm/first-steps.ts';
import { DATABASE_URL, openDatabase } from './database.ts';

let dataSource: DataSource;
let blackCoffee: Drink;

beforeAll(async () => {
  dataSource = await openDatabase();
  const { manager } = dataSource;
  const coffee = await manager.save(Category, { name: 'Cà phê' });
  blackCoffee = await manager.save(Drink, { name: 'Đen đá', price: 25_000, category: coffee });
  await manager.save(Drink, { name: 'Cold brew', price: 55_000, category: coffee });
});

afterAll(() => dataSource.destroy());

test('the data source of the lesson connects and reads', async () => {
  const own = await createDataSource(DATABASE_URL).initialize();
  expect(await own.getRepository(Drink).count()).toBe(2);
  await own.destroy();
});

test('a repository writes a row, changes it and reads it back', async () => {
  expect(await renameCategory(dataSource)).toBe('Trà trái cây');
});

test('a relation is loaded only when it is asked for', async () => {
  expect(await readCategoryOfDrink(dataSource, blackCoffee.id)).toEqual([undefined, 'Cà phê']);
});

test('the query builder keeps the drinks within the price', async () => {
  const drinks = await findCheapDrinks(dataSource, 30_000);
  expect(drinks.map(({ name }) => name)).toEqual(['Đen đá']);
});

test('grouping returns one plain row with numbers for each category', async () => {
  expect(await findHighestPrices(dataSource)).toEqual([{ categoryId: 1, highest: 55_000 }]);
});

test('count and min summarise all the drinks in one row', async () => {
  expect(await countDrinks(dataSource)).toEqual({ drinks: 2, cheapest: 25_000 });
});
