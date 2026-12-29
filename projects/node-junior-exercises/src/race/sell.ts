import { MoreThan, type Repository } from 'typeorm';
import type { Stock } from './stock.entity.ts';

// #region lost
/** Two sellers read the same number, then both write. */
export async function sellTwiceByReading(stocks: Repository<Stock>, id: number): Promise<void> {
  const first = await stocks.findOneByOrFail({ id });
  const second = await stocks.findOneByOrFail({ id });
  await stocks.update(id, { cups: first.cups - 1 });
  await stocks.update(id, { cups: second.cups - 1 });
}
// #endregion lost

// #region conditional
/** The database subtracts, and only while a cup is left. */
export async function sellOne(stocks: Repository<Stock>, id: number): Promise<boolean> {
  const { affected } = await stocks.decrement({ id, cups: MoreThan(0) }, 'cups', 1);
  return affected === 1;
}
// #endregion conditional

// #region version
/** Writes only when nobody has written since this version was read. */
export async function setCups(stocks: Repository<Stock>, id: number, cups: number, seen: number): Promise<boolean> {
  const { affected } = await stocks.update({ id, version: seen }, { cups });
  return affected === 1;
}
// #endregion version

// #region save
export async function saveTwice(stocks: Repository<Stock>, id: number): Promise<void> {
  const first = await stocks.findOneByOrFail({ id });
  const second = await stocks.findOneByOrFail({ id });
  first.cups = 3;
  second.cups = 7;
  await stocks.save(first);
  await stocks.save(second);
}
// #endregion save
