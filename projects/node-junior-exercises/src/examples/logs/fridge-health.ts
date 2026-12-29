import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorService } from '@nestjs/terminus';

// #region fridge
@Controller('health')
export class FridgeHealthController {
  temperature = 4;

  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: HealthIndicatorService,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    const fridge = this.indicators.check('fridge');
    const data = { temperature: this.temperature };
    return this.health.check([() => (this.temperature <= 8 ? fridge.up(data) : fridge.down(data))]);
  }
}
// #endregion fridge
