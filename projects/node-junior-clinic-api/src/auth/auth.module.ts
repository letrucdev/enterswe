import { AuthenticationGuard, AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AccountModule } from '../account/account.module.ts';
import { Clock } from '../common/clock.ts';
import type { Env } from '../config/env.ts';
import { AuthController } from './auth.controller.ts';
import { AuthService } from './auth.service.ts';
import { JwtAuth } from './jwt-auth.provider.ts';
import { PostgresRefreshTokenStore } from './refresh-token.store.ts';
import { RolesGuard } from './roles.guard.ts';

const ACCESS_TOKEN_LIFETIME = '15m';
const SESSION_LIFETIME = '7d';

@Module({
  imports: [
    AccountModule,
    // #region options
    AuthenticationModule.forRootAsync({
      // Registered below instead, next to the guard that must run after it.
      globalGuard: false,
      inject: [ConfigService, Clock],
      useFactory: (config: ConfigService<Env, true>, clock: Clock) => {
        const now = () => clock.now().getTime();
        return {
          accessToken: {
            key: config.get('CLINIC_JWT_SECRET', { infer: true }),
            issuer: 'clinic-api',
            audience: 'clinic-app',
            ttl: ACCESS_TOKEN_LIFETIME,
            now,
          },
          // Equal lifetimes: refreshing does not extend the session.
          refreshToken: { ttl: SESSION_LIFETIME, absoluteTtl: SESSION_LIFETIME, now },
        };
      },
    }),
    // #endregion options
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtAuth,
    PostgresRefreshTokenStore,
    // Guards run in this order. Every route needs a token unless it is @Public().
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
