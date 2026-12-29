import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItem } from './menu-item.entity.ts';

@Injectable()
export class MenuService {
  constructor(@InjectRepository(MenuItem) private readonly items: Repository<MenuItem>) {}

  /** `seenVersion` is the version on the screen of the manager, not one read again here. */
  async changePrice(id: number, price: number, seenVersion: number): Promise<MenuItem> {
    const { affected } = await this.items.update({ id, version: seenVersion }, { price });
    const item = await this.items.findOneBy({ id });
    if (!item) {
      throw new NotFoundException('Drink not found');
    }
    if (affected !== 1) {
      throw new ConflictException(`Someone else has already changed the price to ${item.price}`);
    }
    return item;
  }
}
