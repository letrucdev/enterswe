import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import type { DataSource, Logger } from 'typeorm';
import { Category, Drink } from '../../src/typeorm/entities.ts';
import { listMenu, listMenuSlowly, summarizeCategories } from '../../src/typeorm/menu.ts';
import { openDatabase } from './database.ts';

let queries: string[] = [];
const ignore = () => undefined;
const logger: Logger = {
  logQuery: (query) => queries.push(query),
  logQueryError: ignore,
  logQuerySlow: ignore,
  logSchemaBuild: ignore,
  logMigration: ignore,
  log: ignore,
};
let dataSource: DataSource;

beforeAll(async () => {
  dataSource = await openDatabase(logger);
  const { manager } = dataSource;
  const [coffee, tea] = await manager.save(Category, [{ name: 'Cà phê' }, { name: 'Trà' }, { name: 'Bánh' }]);
  await manager.save(Drink, [
    { name: 'Đen đá', price: 25_000, category: coffee },
    { name: 'Bạc xỉu', price: 35_000, category: coffee },
    { name: 'Trà đào', price: 45_000, category: tea },
  ]);
});

afterAll(() => dataSource.destroy());

beforeEach(() => {
  queries = [];
});

const MENU = ['Cà phê: Đen đá', 'Cà phê: Bạc xỉu', 'Trà: Trà đào'];

// #region counting
test('both versions return the same menu, but not with the same number of queries', async () => {
  expect(await listMenuSlowly(dataSource.manager)).toEqual(MENU);
  expect(queries).toHaveLength(4);

  queries = [];
  expect(await listMenu(dataSource.manager)).toEqual(MENU);
  expect(queries).toHaveLength(1);
});
// #endregion counting

test('the summary needs one query and keeps the empty category', async () => {
  expect(await summarizeCategories(dataSource.manager)).toEqual([
    { name: 'Bánh', drinks: 0, cheapest: null },
    { name: 'Cà phê', drinks: 2, cheapest: 25_000 },
    { name: 'Trà', drinks: 1, cheapest: 45_000 },
  ]);
  expect(queries).toHaveLength(1);
});
