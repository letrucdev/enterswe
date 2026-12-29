import type { DataSource } from 'typeorm';
import { Category, Drink } from './entities.ts';

// #region repository
export async function renameCategory(dataSource: DataSource): Promise<string> {
  const categories = dataSource.getRepository(Category);

  const saved = await categories.save({ name: 'Trà' });
  await categories.update(saved.id, { name: 'Trà trái cây' });

  const found = await categories.findOneByOrFail({ id: saved.id });
  return found.name;
}
// #endregion repository

// #region relation
export async function readCategoryOfDrink(dataSource: DataSource, id: number) {
  const drinks = dataSource.getRepository(Drink);

  const plain = await drinks.findOneByOrFail({ id });
  const loaded = await drinks.findOneOrFail({ where: { id }, relations: { category: true } });

  return [plain.category, loaded.category.name];
}
// #endregion relation

// #region builder
export async function findCheapDrinks(dataSource: DataSource, max: number): Promise<Drink[]> {
  return dataSource
    .getRepository(Drink)
    .createQueryBuilder('drink')
    .where('drink.price <= :max', { max })
    .orderBy('drink.price')
    .getMany();
}
// #endregion builder

// #region group
export async function findHighestPrices(dataSource: DataSource) {
  return dataSource
    .getRepository(Drink)
    .createQueryBuilder('drink')
    .select('drink.category_id', 'categoryId')
    .addSelect('max(drink.price)', 'highest')
    .groupBy('drink.category_id')
    .getRawMany<{ categoryId: number; highest: number }>();
}
// #endregion group

// #region count
export async function countDrinks(dataSource: DataSource) {
  return dataSource
    .getRepository(Drink)
    .createQueryBuilder('drink')
    .select('count(drink.id)', 'drinks')
    .addSelect('min(drink.price)', 'cheapest')
    .getRawOne<{ drinks: number; cheapest: number }>();
}
// #endregion count
