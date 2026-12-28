import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository, type SelectQueryBuilder } from 'typeorm';
import { Clock } from '../common/clock.ts';
import { cutPage, type Page } from '../common/page.ts';
import { BusinessError } from '../error/business-error.ts';
import type { AuctionState } from '../messaging/auction-event.ts';
import { AuctionCache } from './auction-cache.ts';
import { Auction } from './auction.entity.ts';
import { type AuctionResponse, type AuctionSummary, toAuctionResponse, toSummary } from './auction.responses.ts';
import { encodeCursor, type Phase, type SearchQuery } from './auction.schemas.ts';

/** How each phase is found and sorted. Every line has an index of its own. */
const PHASES: Record<Phase, { where: string; sortBy: 'startsAt' | 'endsAt' | 'closedAt'; order: 'ASC' | 'DESC' }> = {
  UPCOMING: { where: `auction.status = 'PUBLISHED' AND auction.startsAt > :now`, sortBy: 'startsAt', order: 'ASC' },
  LIVE: {
    where: `auction.status = 'PUBLISHED' AND auction.startsAt <= :now AND auction.endsAt > :now`,
    sortBy: 'endsAt',
    order: 'ASC',
  },
  ENDED: {
    where: `auction.status IN ('AWAITING_PAYMENT', 'SOLD', 'UNSOLD', 'CANCELLED')`,
    sortBy: 'closedAt',
    order: 'DESC',
  },
};

/** What everybody may see. Drafts do not exist here. */
@Injectable()
export class AuctionCatalog {
  constructor(
    @InjectRepository(Auction) private readonly auctions: Repository<Auction>,
    private readonly cache: AuctionCache,
    private readonly clock: Clock,
  ) {}

  // #region search
  async search({ keyword, phase, cursor, size }: SearchQuery): Promise<Page<AuctionSummary>> {
    const { where, sortBy, order } = PHASES[phase];
    const query = this.published().andWhere(where, { now: await this.clock.now(this.auctions) });
    if (keyword.trim() !== '') {
      query.andWhere(`auction.search @@ plainto_tsquery('simple', unaccent(:keyword))`, { keyword });
    }
    if (cursor) {
      const next = order === 'ASC' ? '>' : '<';
      query.andWhere(`(auction.${sortBy}, auction.id) ${next} (:at, :id)`, cursor);
    }
    const rows = await query
      .orderBy(`auction.${sortBy}`, order)
      .addOrderBy('auction.id', order)
      .take(size + 1)
      .getMany();
    return cutPage(rows, size, toSummary, (last) => encodeCursor({ at: last[sortBy]!, id: last.id }));
  }
  // #endregion search

  find(id: number): Promise<AuctionResponse> {
    return this.cache.get(id, async () => toAuctionResponse(await this.load(id)));
  }

  /** Never from the cache: a client that starts to watch must not begin with an old price. */
  async currentState(id: number): Promise<AuctionState> {
    return (await this.load(id)).toState();
  }

  /** Auctions that should be closed by now. */
  async findOverdue(limit: number): Promise<number[]> {
    const rows = await this.auctions.find({
      select: { id: true },
      where: { status: 'PUBLISHED', endsAt: LessThanOrEqual(await this.clock.now(this.auctions)) },
      order: { endsAt: 'ASC' },
      take: limit,
    });
    return rows.map(({ id }) => id);
  }

  private async load(id: number): Promise<Auction> {
    const auction = await this.published().andWhere('auction.id = :id', { id }).getOne();
    if (!auction) {
      throw new BusinessError('AUCTION_NOT_FOUND');
    }
    return auction;
  }

  private published(): SelectQueryBuilder<Auction> {
    return this.auctions.createQueryBuilder('auction').where('auction.publishedAt IS NOT NULL');
  }
}
