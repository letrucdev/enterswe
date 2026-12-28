import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Clock } from '../common/clock.ts';

@Injectable()
export class RevokedBadges {
  constructor(
    private readonly dataSource: DataSource,
    private readonly clock: Clock,
  ) {}

  async revoke(tokenId: string, expiresAt: Date): Promise<void> {
    await this.dataSource.query(
      'INSERT INTO revoked_badge (token_id, expires_at) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [tokenId, expiresAt],
    );
  }

  async contains(tokenId: string): Promise<boolean> {
    const rows = await this.dataSource.query<unknown[]>('SELECT 1 FROM revoked_badge WHERE token_id = $1', [tokenId]);
    return rows.length > 0;
  }

  /** An expired token is refused anyway, so its row is no longer needed. */
  async deleteExpired(): Promise<void> {
    await this.dataSource.query('DELETE FROM revoked_badge WHERE expires_at <= $1', [this.clock.now()]);
  }
}
