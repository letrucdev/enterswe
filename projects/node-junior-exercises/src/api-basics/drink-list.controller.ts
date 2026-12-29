import { Controller, Get, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsOrder, Repository } from 'typeorm';
import { z } from 'zod';
import { MenuItem } from '../menu/menu-item.entity.ts';

// #region query
const SORTS = {
  NAME: { name: 'ASC', id: 'ASC' },
  CHEAPEST: { price: 'ASC', id: 'ASC' },
} as const satisfies Record<string, FindOptionsOrder<MenuItem>>;

const DrinkQuery = z.object({
  sort: z.enum(['NAME', 'CHEAPEST']).default('NAME'),
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce.number().int().min(1).max(50).default(2),
});
// #endregion query

@Controller('api/v1/drinks')
export class DrinkListController {
  constructor(@InjectRepository(MenuItem) private readonly items: Repository<MenuItem>) {}

  // #region page
  @Get()
  async list(@Query({ schema: DrinkQuery }) { sort, page, size }: z.infer<typeof DrinkQuery>) {
    const [items, totalItems] = await this.items.findAndCount({
      order: SORTS[sort],
      skip: page * size,
      take: size,
    });
    return { names: items.map((item) => item.name), totalItems };
  }
  // #endregion page
}
