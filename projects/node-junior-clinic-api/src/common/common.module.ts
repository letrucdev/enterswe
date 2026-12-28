import { Global, Module } from '@nestjs/common';
import { ClinicCalendar } from './clinic-calendar.ts';
import { Clock, SystemClock } from './clock.ts';

@Global()
@Module({
  providers: [{ provide: Clock, useClass: SystemClock }, ClinicCalendar],
  exports: [Clock, ClinicCalendar],
})
export class CommonModule {}
