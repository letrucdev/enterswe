import type { EntityManager } from 'typeorm';
import { Category, Drink } from './entities.ts';

// #region n-plus-one
/** Broken on purpose: one query for the drinks, then one more for every drink. */
export async function listMenuSlowly(manager: EntityManager): Promise<string[]> {
  const lines: string[] = [];
  for (const drink of await manager.find(Drink, { order: { id: 'ASC' } })) {
    const category = await manager.createQueryBuilder().relation(Drink, 'category').of(drink).loadOne<Category>();
    lines.push(`${category?.name}: ${drink.name}`);
  }
  return lines;
}
// #endregion n-plus-one

// #region joined
export async function listMenu(manager: EntityManager): Promise<string[]> {
  const drinks = await manager.find(Drink, { relations: { category: true }, order: { id: 'ASC' } });
  return drinks.map(({ category, name }) => `${category.name}: ${name}`);
}
// #endregion joined

// #region summary
export interface CategorySummary {
  name: string;
  drinks: number;
  cheapest: number | null;
}

export async function summarizeCategories(manager: EntityManager): Promise<CategorySummary[]> {
  return manager
    .createQueryBuilder(Category, 'category')
    .leftJoin(Drink, 'drink', 'drink.category_id = category.id')
    .select('category.name', 'name')
    .addSelect('count(drink.id)::int', 'drinks')
    .addSelect('min(drink.price)', 'cheapest')
    .groupBy('category.id')
    .orderBy('category.name')
    .getRawMany<CategorySummary>();
}
// #endregion summary
