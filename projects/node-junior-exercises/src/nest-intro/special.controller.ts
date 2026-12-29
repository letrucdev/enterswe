import { Controller, Get } from '@nestjs/common';
import { SpecialService } from './special.service.ts';

// #region controller
@Controller('specials')
export class SpecialController {
  constructor(private readonly specials: SpecialService) {}

  @Get('today')
  today(): { drink: string } {
    return { drink: this.specials.today() };
  }
}
// #endregion controller
