import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('customer_profile')
export class CustomerProfile {
  /** The `sub` of the identity provider. It never changes, unlike a name or an email address. */
  @PrimaryColumn({ type: 'varchar', length: 64 })
  id!: string;

  @Column({ type: 'varchar', length: 80 })
  nickname!: string;
}
