import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const SALE_STATUSES = ['UNPAID', 'PAID', 'EXPIRED'] as const;

export type SaleStatus = (typeof SALE_STATUSES)[number];

@Entity('sale')
export class Sale {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'sold_at', type: 'timestamptz' })
  soldAt!: Date;

  @Column({ type: 'varchar', length: 10 })
  status!: SaleStatus;

  @Column({ type: 'bigint' })
  total!: number;
}
