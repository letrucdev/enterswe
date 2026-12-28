import { Controller, Get, Injectable } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { Clock } from '../common/clock.ts';
import { BirthdayCoupons } from './birthday-coupons.ts';

const HOUR_MS = 60 * 60 * 1000;
/** A day and a bit: a run that starts a little late is not worth an alarm. */
const MAX_SILENCE_MS = 25 * HOUR_MS;

@Injectable()
export class BirthdayHealthIndicator {
  constructor(
    private readonly indicators: HealthIndicatorService,
    private readonly coupons: BirthdayCoupons,
    private readonly clock: Clock,
  ) {}

  check(key: string) {
    const { lastRunAt } = this.coupons;
    const indicator = this.indicators.check(key);
    const silent = this.clock.now().getTime() - lastRunAt.getTime() > MAX_SILENCE_MS;
    return silent ? indicator.down({ lastRunAt }) : indicator.up({ lastRunAt });
  }
}

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator,
    private readonly birthday: BirthdayHealthIndicator,
  ) {}

  /** For the load balancer: can this server answer requests? */
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([() => this.database.pingCheck('database').withTimeout('1s')]);
  }

  /** For the people on call: does everything work, background jobs included? */
  @Get()
  @HealthCheck()
  all() {
    return this.health.check([
      () => this.database.pingCheck('database').withTimeout('1s'),
      () => this.birthday.check('birthdayCoupons'),
    ]);
  }
}
