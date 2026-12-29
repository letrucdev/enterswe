import { PasswordHasher } from '@nestjs/authentication';
import { Injectable, type OnModuleInit } from '@nestjs/common';

export type Role = 'BARISTA' | 'MANAGER';

export interface Staff {
  name: string;
  role: Role;
}

/** Two accounts kept in memory, so the example needs no database. A real app reads them from a table. */
@Injectable()
export class Accounts implements OnModuleInit {
  private readonly rows = new Map<string, Staff & { passwordHash: string }>();

  constructor(private readonly passwords: PasswordHasher) {}

  async onModuleInit(): Promise<void> {
    await this.add({ name: 'an', role: 'BARISTA' }, 'milk-coffee');
    await this.add({ name: 'binh', role: 'MANAGER' }, 'peach-tea');
  }

  // #region verify
  async verify(name: string, password: string): Promise<Staff | null> {
    const row = this.rows.get(name);
    const matches = await this.passwords.verify(password, row?.passwordHash);
    return row && matches ? { name: row.name, role: row.role } : null;
  }
  // #endregion verify

  find(name: string): Staff | null {
    const row = this.rows.get(name);
    return row ? { name: row.name, role: row.role } : null;
  }

  private async add(staff: Staff, password: string): Promise<void> {
    this.rows.set(staff.name, { ...staff, passwordHash: await this.passwords.hash(password) });
  }
}
