import { CurrentUser } from '@nestjs/authentication';
import { Controller, Get, HttpCode, Post } from '@nestjs/common';
import type { Barista } from './badge-auth.provider.ts';
import { RevokedBadges } from './revoked-badges.ts';

@Controller('shifts')
export class ShiftController {
  constructor(private readonly revoked: RevokedBadges) {}

  @Get('me')
  me(@CurrentUser() barista: Barista): { name: string } {
    return { name: barista.name };
  }

  @Post('leave')
  @HttpCode(204)
  async leave(@CurrentUser() { badge }: Barista): Promise<void> {
    await this.revoked.revoke(badge.id, badge.expiresAt);
  }
}
