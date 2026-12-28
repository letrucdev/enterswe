import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { DAY_MS, earlier, MINUTE_MS, plus } from '../common/time.ts';
import { BusinessError } from '../error/business-error.ts';
import type { AuctionState } from '../messaging/auction-event.ts';
import type { AuctionStatus } from '../messaging/auction-status.ts';

const MIN_DURATION_MS = 5 * MINUTE_MS;
const MAX_DURATION_MS = 7 * DAY_MS;
const DEPOSIT_DIVISOR = 10;

export interface AuctionDraft {
  title: string;
  description: string;
  startingPrice: number;
  bidStep: number;
  startsAt: Date;
  endsAt: Date;
}

@Entity('auction')
export class Auction {
  static readonly TITLE_MAX = 200;
  static readonly DESCRIPTION_MAX = 5000;
  static readonly CANCEL_REASON_MAX = 500;
  static readonly EXTENSION_MS = 2 * MINUTE_MS;
  static readonly MAX_OVERTIME_MS = 30 * MINUTE_MS;

  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'seller_id', type: 'varchar', length: 64 })
  sellerId!: string;

  @Column({ type: 'varchar', length: Auction.TITLE_MAX })
  title!: string;

  @Column({ type: 'varchar', length: Auction.DESCRIPTION_MAX })
  description!: string;

  @Column({ name: 'starting_price', type: 'bigint' })
  startingPrice!: number;

  @Column({ name: 'bid_step', type: 'bigint' })
  bidStep!: number;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  endsAt!: Date;

  @Column({ name: 'original_ends_at', type: 'timestamptz' })
  originalEndsAt!: Date;

  @Column({ type: 'varchar', length: 16 })
  status!: AuctionStatus;

  @Column({ name: 'current_price', type: 'bigint', nullable: true })
  currentPrice!: number | null;

  @Column({ name: 'highest_bidder_id', type: 'varchar', length: 64, nullable: true })
  highestBidderId!: string | null;

  @Column({ name: 'highest_bidder_no', type: 'integer', nullable: true })
  highestBidderNo!: number | null;

  @Column({ name: 'bid_count', type: 'integer' })
  bidCount!: number;

  /** Grows with every change that watchers can see. */
  @Column({ type: 'bigint' })
  version!: number;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt!: Date | null;

  /** When it stopped taking bids: closed, or cancelled long before its end. */
  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  @Column({ name: 'cancel_reason', type: 'varchar', length: Auction.CANCEL_REASON_MAX, nullable: true })
  cancelReason!: string | null;

  static draft(sellerId: string, draft: AuctionDraft): Auction {
    const auction = Object.assign(new Auction(), {
      sellerId,
      status: 'DRAFT',
      currentPrice: null,
      highestBidderId: null,
      highestBidderNo: null,
      bidCount: 0,
      version: 0,
      publishedAt: null,
      closedAt: null,
      cancelReason: null,
    } satisfies Partial<Auction>);
    auction.describe(draft);
    return auction;
  }

  /** BR-04 */
  edit(draft: AuctionDraft): void {
    this.requireDraft();
    this.describe(draft);
  }

  /** BR-02, BR-04 */
  publish(now: Date): void {
    this.requireDraft();
    if (this.startsAt <= now) {
      throw new BusinessError('AUCTION_TIME_INVALID');
    }
    this.publishedAt = now;
    this.moveTo('PUBLISHED');
  }

  isSoldBy(userId: string): boolean {
    return this.sellerId === userId;
  }

  get isPublic(): boolean {
    return this.publishedAt !== null;
  }

  /** BR-06. The starting price is a multiple of 10,000, so this one stays a multiple of 1,000. */
  get depositAmount(): number {
    return this.startingPrice / DEPOSIT_DIVISOR;
  }

  /** BR-12 */
  get minimumNextBid(): number {
    return this.currentPrice === null ? this.startingPrice : this.currentPrice + this.bidStep;
  }

  /** BR-07 */
  requireDepositsOpen(now: Date): void {
    if (this.status !== 'PUBLISHED' || now >= this.endsAt) {
      throw new BusinessError('AUCTION_NOT_OPEN');
    }
  }

  // #region bid
  /** BR-09, BR-10: whether this person may bid now at all. */
  requireBiddingOpen(bidderId: string, now: Date): void {
    if (this.isSoldBy(bidderId)) {
      throw new BusinessError('OWN_AUCTION');
    }
    if (this.status !== 'PUBLISHED' || now < this.startsAt || now >= this.endsAt) {
      throw new BusinessError('AUCTION_NOT_OPEN');
    }
  }

  /** BR-12, BR-13, BR-15. @returns whether the bid moved the end */
  accept(bidder: { id: string; no: number }, amount: number, now: Date): boolean {
    if (this.highestBidderId === bidder.id) {
      throw new BusinessError('ALREADY_HIGHEST');
    }
    if (amount < this.minimumNextBid) {
      throw new BusinessError('BID_TOO_LOW', { minimumNextBid: this.minimumNextBid });
    }
    this.currentPrice = amount;
    this.highestBidderId = bidder.id;
    this.highestBidderNo = bidder.no;
    this.bidCount++;
    this.version++;
    return this.extend(now);
  }

  private extend(now: Date): boolean {
    const latestEnd = plus(this.originalEndsAt, Auction.MAX_OVERTIME_MS);
    const wanted = earlier(plus(now, Auction.EXTENSION_MS), latestEnd);
    if (wanted <= this.endsAt) {
      return false;
    }
    this.endsAt = wanted;
    return true;
  }
  // #endregion bid

  hasEnded(now: Date): boolean {
    return now >= this.endsAt;
  }

  /** BR-18 */
  close(now: Date): void {
    this.requireStatus('PUBLISHED');
    this.closedAt = now;
    this.moveTo(this.bidCount > 0 ? 'AWAITING_PAYMENT' : 'UNSOLD');
  }

  sell(): void {
    this.requireStatus('AWAITING_PAYMENT');
    this.moveTo('SOLD');
  }

  giveUp(): void {
    this.requireStatus('AWAITING_PAYMENT');
    this.moveTo('UNSOLD');
  }

  /** BR-05 */
  cancelBySeller(now: Date): void {
    if (this.status !== 'DRAFT' && !(this.status === 'PUBLISHED' && now < this.startsAt)) {
      throw new BusinessError('CANCEL_NOT_ALLOWED');
    }
    this.closedAt = now;
    this.moveTo('CANCELLED');
  }

  /** BR-05 */
  cancelByAdmin(reason: string, now: Date): void {
    if (this.status !== 'PUBLISHED' && this.status !== 'AWAITING_PAYMENT') {
      throw new BusinessError('CANCEL_NOT_ALLOWED');
    }
    this.cancelReason = reason;
    this.closedAt ??= now;
    this.moveTo('CANCELLED');
  }

  toState(): AuctionState {
    return {
      auctionId: this.id,
      version: this.version,
      status: this.status,
      currentPrice: this.currentPrice,
      minimumNextBid: this.minimumNextBid,
      highestBidderNo: this.highestBidderNo,
      bidCount: this.bidCount,
      endsAt: this.endsAt.toISOString(),
    };
  }

  private describe({ title, description, startingPrice, bidStep, startsAt, endsAt }: AuctionDraft): void {
    const duration = endsAt.getTime() - startsAt.getTime();
    if (duration < MIN_DURATION_MS || duration > MAX_DURATION_MS) {
      throw new BusinessError('AUCTION_TIME_INVALID');
    }
    Object.assign(this, { title, description, startingPrice, bidStep, startsAt, endsAt, originalEndsAt: endsAt });
  }

  private requireDraft(): void {
    if (this.status !== 'DRAFT') {
      throw new BusinessError('AUCTION_NOT_DRAFT');
    }
  }

  /** The callers look at the status first. Reaching this is a bug, not a mistake of the user. */
  private requireStatus(expected: AuctionStatus): void {
    if (this.status !== expected) {
      throw new Error(`Auction ${this.id} is ${this.status}, expected ${expected}`);
    }
  }

  private moveTo(status: AuctionStatus): void {
    this.status = status;
    this.version++;
  }
}
