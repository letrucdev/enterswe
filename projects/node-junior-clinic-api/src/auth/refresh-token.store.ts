import { AuthenticationStorage, type RefreshTokenRecord, type RefreshTokenStore } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

interface RefreshTokenRow {
  id: string;
  session_id: string;
  account_id: number;
  created_at: Date;
  expires_at: Date;
  session_expires_at: Date;
  used_at: Date | null;
  claims: Record<string, unknown> | null;
}

/** Keeps the refresh tokens of @nestjs/authentication. One login is one `login_session`, which the library calls a family. */
@Injectable()
export class PostgresRefreshTokenStore implements RefreshTokenStore {
  constructor(
    private readonly dataSource: DataSource,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const [row] = await this.dataSource.query<RefreshTokenRow[]>(
      `SELECT t.id, t.session_id, s.account_id, t.created_at, t.expires_at, s.expires_at AS session_expires_at,
              t.used_at, t.claims
       FROM refresh_token t
       JOIN login_session s ON s.id = t.session_id
       WHERE t.id = $1`,
      [id],
    );
    return (
      row && {
        id: row.id,
        familyId: row.session_id,
        userId: String(row.account_id),
        createdAt: row.created_at,
        expiresAt: row.expires_at,
        familyExpiresAt: row.session_expires_at,
        ...(row.used_at && { usedAt: row.used_at }),
        ...(row.claims && { claims: row.claims }),
      }
    );
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.dataSource.query('DELETE FROM login_session WHERE account_id = $1 AND expires_at <= $2', [
      record.userId,
      record.createdAt,
    ]);
    // The first token of a login brings its session with it.
    await this.dataSource.query(
      `WITH session AS (
         INSERT INTO login_session (id, account_id, expires_at, created_at)
         VALUES ($2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING)
       INSERT INTO refresh_token (id, session_id, created_at, expires_at, used_at, claims)
       VALUES ($1, $2, $5, $6, $7, $8)`,
      [
        record.id,
        record.familyId,
        record.userId,
        record.familyExpiresAt,
        record.createdAt,
        record.expiresAt,
        record.usedAt ?? null,
        record.claims ?? null,
      ],
    );
  }

  // #region use-once
  /** One statement, so of two parallel calls only one finds the token unused. */
  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const [, updated] = await this.dataSource.query<[unknown[], number]>(
      'UPDATE refresh_token SET used_at = $2 WHERE id = $1 AND used_at IS NULL',
      [id, at],
    );
    return updated === 1;
  }
  // #endregion use-once

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.dataSource.query('UPDATE login_session SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL', [
      familyId,
    ]);
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const rows = await this.dataSource.query<unknown[]>(
      'SELECT 1 FROM login_session WHERE id = $1 AND revoked_at IS NOT NULL',
      [familyId],
    );
    return rows.length > 0;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.dataSource.query(
      'UPDATE login_session SET revoked_at = now() WHERE account_id = $1 AND revoked_at IS NULL',
      [userId],
    );
  }
}
