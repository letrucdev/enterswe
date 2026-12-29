import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';

export interface TopUp {
  cardCode: string;
  amount: number;
}

export interface Receipt extends TopUp {
  balance: number;
}

@Injectable()
export class TopUpService {
  constructor(private readonly dataSource: DataSource) {}

  // #region top-up
  topUp(key: string, { cardCode, amount }: TopUp): Promise<Receipt> {
    return this.dataSource.transaction(async (manager) => {
      const cards = await manager.query<unknown[]>('SELECT 1 FROM gift_card WHERE code = $1', [cardCode]);
      if (cards.length === 0) {
        throw new NotFoundException('Card not found');
      }
      // A second request with this key waits here until the first one commits, then inserts nothing.
      const inserted = await manager.query<unknown[]>(
        `INSERT INTO top_up (idempotency_key, card_code, amount) VALUES ($1, $2, $3)
         ON CONFLICT (idempotency_key) DO NOTHING
         RETURNING 1`,
        [key, cardCode, amount],
      );
      if (inserted.length === 0) {
        return replay(manager, key, { cardCode, amount });
      }
      const [[card]] = await manager.query<[{ balance: number }[], number]>(
        'UPDATE gift_card SET balance = balance + $1 WHERE code = $2 RETURNING balance',
        [amount, cardCode],
      );
      const { balance } = card!;
      await manager.query('UPDATE top_up SET balance_after = $1 WHERE idempotency_key = $2', [balance, key]);
      return { cardCode, amount, balance };
    });
  }
  // #endregion top-up
}

// #region replay
/** Answers with the first result. The same key with other content is a mistake of the client. */
async function replay(manager: EntityManager, key: string, request: TopUp): Promise<Receipt> {
  const [first] = await manager.query<Receipt[]>(
    `SELECT card_code AS "cardCode", amount, balance_after AS balance FROM top_up WHERE idempotency_key = $1`,
    [key],
  );
  if (first?.cardCode !== request.cardCode || first.amount !== request.amount) {
    throw new UnprocessableEntityException('This Idempotency-Key was used for another request');
  }
  return first;
}
// #endregion replay
