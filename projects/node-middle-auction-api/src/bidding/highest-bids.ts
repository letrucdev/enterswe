import type { EntityManager } from 'typeorm';

export interface HighestBid {
  bidderId: string;
  amount: number;
}

/** The highest bid of each of the two best bidders, the winner first. */
export async function findTopTwo(manager: EntityManager, auctionId: number): Promise<HighestBid[]> {
  return manager.query<HighestBid[]>(
    `SELECT bidder_id AS "bidderId", max(amount) AS amount FROM bid WHERE auction_id = $1
     GROUP BY bidder_id ORDER BY max(amount) DESC LIMIT 2`,
    [auctionId],
  );
}
