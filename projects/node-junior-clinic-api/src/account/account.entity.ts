import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Role } from './role.ts';

@Entity('account')
export class Account {
  static readonly EMAIL_MAX = 254;
  static readonly FULL_NAME_MAX = 120;

  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ type: 'varchar', length: Account.EMAIL_MAX })
  email!: string;

  /** Loaded only where the login asks for it. */
  @Column({ name: 'password_hash', type: 'varchar', length: 200, select: false })
  passwordHash!: string;

  @Column({ name: 'full_name', type: 'varchar', length: Account.FULL_NAME_MAX })
  fullName!: string;

  @Column({ type: 'varchar', length: 12 })
  role!: Role;
}
