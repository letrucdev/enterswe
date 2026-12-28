import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const MEMBER_STATUSES = ['ACTIVE', 'LOCKED'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

@Entity('member')
export class Member {
  @PrimaryGeneratedColumn('identity', { type: 'bigint' })
  id!: number;

  @Column({ name: 'full_name', type: 'varchar', length: 120 })
  fullName!: string;

  @Column({ type: 'varchar', length: 254 })
  email!: string;

  @Column({ type: 'varchar', length: 10 })
  status: MemberStatus = 'ACTIVE';

  isLocked(): boolean {
    return this.status === 'LOCKED';
  }
}
