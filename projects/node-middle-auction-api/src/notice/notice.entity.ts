import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type NoticeType =
  | 'OUTBID'
  | 'AUCTION_WON'
  | 'PURCHASE_INVITED'
  | 'PURCHASE_EXPIRED'
  | 'AUCTION_SOLD'
  | 'AUCTION_UNSOLD'
  | 'AUCTION_CANCELLED'
  | 'DEPOSIT_REFUNDED';

@Entity('notice')
export class Notice {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'user_id', type: 'varchar', length: 64 })
  userId!: string;

  @Column({ type: 'varchar', length: 20 })
  type!: NoticeType;

  @Column({ name: 'auction_id', type: 'bigint' })
  auctionId!: number;

  @Column({ name: 'offer_id', type: 'bigint', nullable: true })
  offerId!: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
