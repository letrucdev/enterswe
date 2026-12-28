import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type CreditReason = 'SALE' | 'FORFEITED_DEPOSIT';

@Entity('seller_credit')
export class SellerCredit {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'auction_id', type: 'bigint' })
  auctionId!: number;

  @Column({ name: 'seller_id', type: 'varchar', length: 64 })
  sellerId!: string;

  @Column({ type: 'varchar', length: 20 })
  reason!: CreditReason;

  @Column({ type: 'bigint' })
  amount!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
