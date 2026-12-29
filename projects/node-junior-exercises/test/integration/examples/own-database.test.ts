import { expect, test } from 'vitest';
import { createDatabase } from '../../support/cafe.ts';
import { execute } from '../../support/start-postgres.ts';

/** Checks the exercise of lesson 10: what one test file writes, another never sees. */
test('every database that a test file gets is its own', { timeout: 30_000 }, async () => {
  const first = await createDatabase();
  const second = await createDatabase();
  const insert = "INSERT INTO menu_item (id, name, price) VALUES (999, 'Iced black coffee', 25000)";

  await execute(first, insert);

  await expect(execute(second, insert)).resolves.toBeUndefined();
});
