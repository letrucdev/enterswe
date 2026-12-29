import { afterAll, beforeAll, expect, test } from 'vitest';
import { MENU_WITH_REVIEWS, MenuReviews } from '../../src/review/menu-reviews.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
beforeAll(async () => {
  cafe = await startCafe({ providers: [MenuReviews] });
  await cafe.dataSource.query(`
    INSERT INTO menu_item (id, name) SELECT n, 'Drink ' || lpad(n::text, 3, '0') FROM generate_series(1, 300) n;
    INSERT INTO review (item_id, stars, comment) SELECT 1 + n % 299, 1 + n % 5, 'Visit ' || n FROM generate_series(1, 29900) n;
    ANALYZE;`);
});
afterAll(() => cafe?.app.close());

test('shows the two newest reviews of every item, and items without any', async () => {
  const menu = await cafe.app.get(MenuReviews).findAll();
  expect(menu).toHaveLength(300);
  expect(menu[0]).toEqual({
    id: 1,
    name: 'Drink 001',
    reviews: [
      { stars: 1, comment: 'Visit 29900' },
      { stars: 2, comment: 'Visit 29601' },
    ],
  });
  expect(menu.at(-1)).toEqual({ id: 300, name: 'Drink 300', reviews: [] });
});

test('reads two rows per item from the index, not the whole table', async () => {
  const lines = await cafe.dataSource.query<{ 'QUERY PLAN': string }[]>(`EXPLAIN ANALYZE ${MENU_WITH_REVIEWS}`, [2]);
  const plan = lines.map((line) => line['QUERY PLAN']).join('\n');
  expect(plan).toContain('Index Scan using ix_review_item on review');
  expect(plan).not.toContain('Seq Scan on review');
});
