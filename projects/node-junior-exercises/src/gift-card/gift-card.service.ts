import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, Repository } from 'typeorm';
import { GiftCard } from './gift-card.entity.ts';

export interface Visitor {
  name: string;
  role: 'CUSTOMER' | 'CASHIER';
}

@Injectable()
export class GiftCardService {
  constructor(@InjectRepository(GiftCard) private readonly cards: Repository<GiftCard>) {}

  list(visitor: Visitor): Promise<GiftCard[]> {
    return this.cards.find({ where: visibleTo(visitor), order: { code: 'ASC' } });
  }

  async get(visitor: Visitor, code: string): Promise<GiftCard> {
    const card = await this.cards.findOneBy({ code, ...visibleTo(visitor) });
    if (!card) {
      throw new NotFoundException('Không tìm thấy thẻ');
    }
    return card;
  }
}

function visibleTo({ name, role }: Visitor): FindOptionsWhere<GiftCard> {
  switch (role) {
    case 'CASHIER':
      return {};
    case 'CUSTOMER':
      return { owner: name };
    default:
      throw new Error(`Unknown role: ${String(role satisfies never)}`);
  }
}
