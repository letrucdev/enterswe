import { Controller, Get, UseGuards } from '@nestjs/common';
import { Roles, RolesGuard } from './roles.guard.ts';

// #region report
@Controller('reports')
@UseGuards(RolesGuard)
export class ReportController {
  @Get('sales')
  @Roles(['MANAGER'])
  sales(): { total: number } {
    return { total: 1_250_000 };
  }
}
// #endregion report
