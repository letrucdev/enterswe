import { Controller, Get, Query, UseFilters, UseGuards, UseInterceptors } from '@nestjs/common';
import { CupsPipe } from './cups.pipe.ts';
import { SoldOutError, SoldOutFilter } from './sold-out.filter.ts';
import { StaffGuard } from './staff.guard.ts';
import { TimingInterceptor } from './timing.interceptor.ts';

const CUPS_LEFT = 5;

// #region controller
@Controller('tickets')
@UseGuards(StaffGuard)
@UseInterceptors(TimingInterceptor)
@UseFilters(SoldOutFilter)
export class TicketController {
  @Get()
  order(@Query('cups', CupsPipe) cups: number): { cups: number } {
    console.log('5. handler');
    if (cups > CUPS_LEFT) {
      throw new SoldOutError();
    }
    return { cups };
  }
}
// #endregion controller
