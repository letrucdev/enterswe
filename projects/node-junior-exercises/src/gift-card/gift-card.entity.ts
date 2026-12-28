import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('gift_card')
export class GiftCard {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  code!: string;

  @Column({ type: 'varchar', length: 50 })
  owner!: string;

  @Column({ type: 'bigint' })
  balance!: number;
}
