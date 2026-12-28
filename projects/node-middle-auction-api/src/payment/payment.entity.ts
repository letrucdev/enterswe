import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const PAYMENT_PURPOSES = ['DEPOSIT', 'OFFER'] as const;

export type PaymentPurpose = (typeof PAYMENT_PURPOSES)[number];

export type PaymentStatus = 'CREATED' | 'SUCCEEDED';

@Entity('payment')
export class Payment {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'auction_id', type: 'bigint' })
  auctionId!: number;

  @Column({ name: 'payer_id', type: 'varchar', length: 64 })
  payerId!: string;

  @Column({ type: 'varchar', length: 10 })
  purpose!: PaymentPurpose;

  /** The deposit or the offer that is paid. */
  @Column({ name: 'subject_id', type: 'bigint' })
  subjectId!: number;

  @Column({ type: 'bigint' })
  amount!: number;

  @Column({ name: 'provider_ref', type: 'varchar', length: 100 })
  providerRef!: string;

  @Column({ name: 'pay_url', type: 'varchar', length: 1000 })
  payUrl!: string;

  @Column({ name: 'pay_before', type: 'timestamptz' })
  payBefore!: Date;

  @Column({ type: 'varchar', length: 10, default: 'CREATED' })
  status!: PaymentStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
