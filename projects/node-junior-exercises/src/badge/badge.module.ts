import { AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { Clock, ClockModule } from '../common/clock.ts';
import { BadgeAuth } from './badge-auth.provider.ts';
import { RevokedBadges } from './revoked-badges.ts';
import { ShiftController } from './shift.controller.ts';

/** The key is written here only because this is an exercise. A real one comes from the environment. */
const EXERCISE_KEY = 'only-for-the-exercise-only-for-the-exercise';

@Module({
  imports: [
    ClockModule,
    AuthenticationModule.forRootAsync({
      imports: [ClockModule],
      inject: [Clock],
      useFactory: (clock: Clock) => ({
        accessToken: {
          key: EXERCISE_KEY,
          issuer: 'cafe',
          audience: 'cafe-staff',
          ttl: '15m',
          now: () => clock.now().getTime(),
        },
        refreshToken: false,
      }),
    }),
  ],
  controllers: [ShiftController],
  providers: [BadgeAuth, RevokedBadges],
  exports: [RevokedBadges],
})
export class BadgeModule {}
