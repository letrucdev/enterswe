import { Controller, Get, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsOrder, Repository } from 'typeorm';
import { z } from 'zod';
import { Sale, SALE_STATUSES } from './sale.entity.ts';

/** The client names an order, never a column. The id keeps equal rows in one place. */
const SORTS = {
  NEWEST: { soldAt: 'DESC', id: 'DESC' },
  HIGHEST_TOTAL: { total: 'DESC', id: 'DESC' },
} as const satisfies Record<string, FindOptionsOrder<Sale>>;

const SaleQuery = z.object({
  status: z.enum(SALE_STATUSES).optional(),
  sort: z.enum(Object.keys(SORTS) as (keyof typeof SORTS)[]).default('NEWEST'),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(100).default(20),
});

@Controller('sales')
export class SaleController {
  constructor(@InjectRepository(Sale) private readonly sales: Repository<Sale>) {}

  @Get()
  async list(@Query({ schema: SaleQuery }) { status, sort, page, size }: z.infer<typeof SaleQuery>) {
    const [items, totalItems] = await this.sales.findAndCount({
      ...(status && { where: { status } }),
      order: SORTS[sort],
      skip: page * size,
      take: size,
    });
    return { items, page, size, totalItems, totalPages: Math.ceil(totalItems / size) };
  }
}
