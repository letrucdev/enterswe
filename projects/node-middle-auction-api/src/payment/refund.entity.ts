import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Payment } from './payment.entity.ts';

export type RefundReason = 'DEPOSIT_RETURNED' | 'PAID_TOO_LATE';

export type RefundStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED';

@Entity('refund')
export class Refund {
  static readonly MAX_ATTEMPTS = 5;

  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'payment_id', type: 'bigint' })
  paymentId!: number;

  @ManyToOne(() => Payment)
  @JoinColumn({ name: 'payment_id' })
  payment!: Payment;

  @Column({ type: 'varchar', length: 20 })
  reason!: RefundReason;

  @Column({ type: 'varchar', length: 10 })
  status!: RefundStatus;

  @Column({ type: 'integer' })
  attempts!: number;

  @Column({ name: 'next_attempt_at', type: 'timestamptz' })
  nextAttemptAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
