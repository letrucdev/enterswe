import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { DAY_MS, MINUTE_MS, plus } from '../common/time.ts';
import { BusinessError } from '../error/business-error.ts';

export type OfferRole = 'WINNER' | 'RUNNER_UP';

export type OfferStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'DECLINED' | 'CANCELLED';

@Entity('offer')
export class Offer {
  static readonly LIFETIME_MS = DAY_MS;
  /** BR-27: a payment made in the last second is reported a little later. */
  static readonly GRACE_MS = 5 * MINUTE_MS;

  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'auction_id', type: 'bigint' })
  auctionId!: number;

  @Column({ name: 'buyer_id', type: 'varchar', length: 64 })
  buyerId!: string;

  @Column({ type: 'varchar', length: 10 })
  role!: OfferRole;

  @Column({ type: 'varchar', length: 10 })
  status!: OfferStatus;

  @Column({ type: 'bigint' })
  price!: number;

  @Column({ name: 'deposit_amount', type: 'bigint' })
  depositAmount!: number;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  get amountDue(): number {
    return this.price - this.depositAmount;
  }

  /** When the system stops to wait for the money. */
  get givenUpAt(): Date {
    return plus(this.expiresAt, Offer.GRACE_MS);
  }

  /** BR-20 */
  requireOpen(now: Date): void {
    if (this.status !== 'PENDING' || now >= this.expiresAt) {
      throw new BusinessError('OFFER_CLOSED');
    }
  }
}
