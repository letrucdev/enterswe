import { randomBytes } from 'node:crypto';
import { AuthenticationModule } from '@nestjs/authentication';
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { Accounts } from './accounts.ts';
import { AuthController } from './auth.controller.ts';
import { StaffAuth } from './staff-auth.provider.ts';

// #region module
@Module({
  imports: [
    AuthenticationModule.forRoot({
      accessToken: {
        // A new random key at each start, for this example only. A real app reads it from the environment.
        key: randomBytes(32).toString('base64'),
        issuer: 'cafe-api',
        audience: 'cafe-app',
        ttl: '15m',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [Accounts, StaffAuth, { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() }],
})
export class LoginModule {}
// #endregion module
