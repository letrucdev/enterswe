import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type OrderStatus = 'PLACED' | 'PAID' | 'READY' | 'PICKED_UP' | 'ABANDONED';

@Entity('cafe_order')
export class Order {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'customer_id', type: 'varchar', length: 64 })
  customerId!: string;

  @Column({ type: 'varchar', length: 10 })
  status!: OrderStatus;

  /** Until when the bar keeps a finished order. */
  @Column({ name: 'hold_until', type: 'timestamptz', nullable: true })
  holdUntil!: Date | null;
}
