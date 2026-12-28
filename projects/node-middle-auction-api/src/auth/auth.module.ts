import { AuthenticationGuard, AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuth } from './jwt-auth.provider.ts';
import { RolesGuard } from './roles.guard.ts';

@Module({
  // The guard is registered below instead, next to the one that must run after it.
  imports: [AuthenticationModule.forRoot({ globalGuard: false })],
  providers: [
    JwtAuth,
    // Guards run in this order. Every route needs a token unless it is @Public().
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
