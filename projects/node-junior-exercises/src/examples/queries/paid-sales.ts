import type { DataSource } from 'typeorm';
import { Sale } from '../../sale/sale.entity.ts';

// #region page
export async function findPaidSales(dataSource: DataSource, min?: number) {
  const query = dataSource.getRepository(Sale).createQueryBuilder('sale').where("sale.status = 'PAID'");
  if (min !== undefined) {
    query.andWhere('sale.total >= :min', { min });
  }
  const [sales, count] = await query.orderBy('sale.id').offset(0).limit(2).getManyAndCount();
  return { totals: sales.map((sale) => sale.total), count };
}
// #endregion page
