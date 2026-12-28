import { TypeOrmModule } from '@nestjs/typeorm';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { GiftCard } from '../../src/gift-card/gift-card.entity.ts';
import { GiftCardService, type Visitor } from '../../src/gift-card/gift-card.service.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

const an: Visitor = { name: 'an', role: 'CUSTOMER' };
const cashier: Visitor = { name: 'binh', role: 'CASHIER' };

let cafe: Cafe;
let cards: GiftCardService;

beforeAll(async () => {
  cafe = await startCafe({ imports: [TypeOrmModule.forFeature([GiftCard])], providers: [GiftCardService] });
  cards = cafe.app.get(GiftCardService);
  await cafe.dataSource.query(`INSERT INTO gift_card (code, owner) VALUES ('A1', 'an'), ('A2', 'an'), ('C1', 'chi')`);
});

afterAll(() => cafe.app.close());

const codes = async (visitor: Visitor) => (await cards.list(visitor)).map(({ code }) => code);

test('a customer sees their own cards, a cashier sees all', async () => {
  expect(await codes(an)).toEqual(['A1', 'A2']);
  expect(await codes(cashier)).toEqual(['A1', 'A2', 'C1']);
  expect(await cards.get(an, 'A1')).toMatchObject({ owner: 'an' });
  expect(await cards.get(cashier, 'C1')).toMatchObject({ owner: 'chi' });
});

test('the card of someone else looks like a missing one', async () => {
  const errorFor = (code: string) => cards.get(an, code).catch((error: unknown) => error);
  const missing = await errorFor('X9');
  expect(missing).toMatchObject({ status: 404 });
  expect(await errorFor('C1')).toEqual(missing);
});
