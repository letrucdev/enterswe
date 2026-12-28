import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type DepositStatus = 'PENDING' | 'EXPIRED' | 'HELD' | 'APPLIED' | 'FORFEITED' | 'REFUND_DUE' | 'REFUNDED';

@Entity('deposit')
export class Deposit {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'auction_id', type: 'bigint' })
  auctionId!: number;

  @Column({ name: 'bidder_id', type: 'varchar', length: 64 })
  bidderId!: string;

  @Column({ type: 'bigint' })
  amount!: number;

  @Column({ type: 'varchar', length: 10, default: 'PENDING' })
  status!: DepositStatus;

  /** What others see instead of the person. Given once the deposit is paid. BR-17 */
  @Column({ name: 'bidder_no', type: 'integer', nullable: true })
  bidderNo!: number | null;

  @Column({ name: 'payment_id', type: 'bigint', nullable: true })
  paymentId!: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
