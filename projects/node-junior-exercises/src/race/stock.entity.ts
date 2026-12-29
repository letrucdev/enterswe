import { Column, Entity, PrimaryColumn, VersionColumn } from 'typeorm';

/** How many cups of one drink are left. */
@Entity('stock')
export class Stock {
  @PrimaryColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'integer' })
  cups!: number;

  @VersionColumn({ type: 'integer' })
  version!: number;
}
