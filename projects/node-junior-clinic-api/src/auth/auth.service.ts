import { RefreshTokenError, type TokenPair, TokenService } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { AccountService } from '../account/account.service.ts';
import { BusinessError } from '../error/business-error.ts';
import type { LoginRequest } from './auth.schemas.ts';

export interface TokenResponse {
  accessToken: string;
  expiresInSeconds: number;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly accounts: AccountService,
    private readonly tokens: TokenService,
  ) {}

  async login({ email, password }: LoginRequest): Promise<TokenResponse> {
    const account = await this.accounts.findByCredentials(email, password);
    if (!account) {
      throw new BusinessError('BAD_CREDENTIALS');
    }
    // Anyone holding the token can read it, so it carries no email and no name.
    return toResponse(await this.tokens.issue(String(account.id), { claims: { role: account.role } }));
  }

  /** BR-13: the library ends the whole session when a used token comes back. */
  async refresh(refreshToken: string): Promise<TokenResponse> {
    try {
      return toResponse(await this.tokens.refresh(refreshToken, { claims: (_, userId) => this.currentRole(userId) }));
    } catch (error) {
      if (error instanceof RefreshTokenError) {
        throw new BusinessError('REFRESH_TOKEN_INVALID');
      }
      throw error;
    }
  }

  async logout(refreshToken: string): Promise<void> {
    if (!(await this.tokens.revoke(refreshToken))) {
      throw new BusinessError('REFRESH_TOKEN_INVALID');
    }
  }

  /** Read again, so a changed role reaches the next access token. */
  private async currentRole(userId: string) {
    const account = await this.accounts.findById(Number(userId));
    if (!account) {
      throw new BusinessError('REFRESH_TOKEN_INVALID');
    }
    return { role: account.role };
  }
}

function toResponse({ accessToken, expiresIn, refreshToken }: TokenPair): TokenResponse {
  return { accessToken, expiresInSeconds: expiresIn, refreshToken };
}
