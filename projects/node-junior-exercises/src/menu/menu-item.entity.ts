import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from 'typeorm';

@Entity('menu_item')
export class MenuItem {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'bigint' })
  price!: number;

  @VersionColumn({ type: 'integer' })
  version!: number;
}
