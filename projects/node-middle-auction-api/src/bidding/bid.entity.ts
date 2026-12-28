import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bid')
export class Bid {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'auction_id', type: 'bigint' })
  auctionId!: number;

  @Column({ name: 'bidder_id', type: 'varchar', length: 64 })
  bidderId!: string;

  @Column({ name: 'bidder_no', type: 'integer' })
  bidderNo!: number;

  @Column({ type: 'bigint' })
  amount!: number;

  @Column({ name: 'idempotency_key', type: 'uuid' })
  idempotencyKey!: string;

  /** This and `endsAt` are kept so that a repeated request gets the same answer. */
  @Column({ type: 'boolean' })
  extended!: boolean;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  endsAt!: Date;

  @Column({ name: 'placed_at', type: 'timestamptz' })
  placedAt!: Date;
}
