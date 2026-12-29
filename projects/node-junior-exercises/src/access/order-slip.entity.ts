import { Column, Entity, PrimaryColumn } from 'typeorm';

/** A paper slip with one order, written by one barista. */
@Entity('order_slip')
export class OrderSlip {
  @PrimaryColumn({ type: 'integer' })
  id!: number;

  @Column({ name: 'taken_by', type: 'varchar', length: 50 })
  takenBy!: string;

  @Column({ type: 'varchar', length: 80 })
  drink!: string;
}
