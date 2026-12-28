import { Module } from '@nestjs/common';
import { OrderingModule } from '../ordering/index.ts';
import { StampCards } from './stamp-cards.ts';

@Module({ imports: [OrderingModule], providers: [StampCards] })
export class LoyaltyModule {}
