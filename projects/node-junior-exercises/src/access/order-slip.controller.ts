import { CurrentUser } from '@nestjs/authentication';
import { Controller, Get, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Staff } from '../login/accounts.ts';
import { OrderSlip } from './order-slip.entity.ts';

@Controller('slips')
export class OrderSlipController {
  constructor(@InjectRepository(OrderSlip) private readonly slips: Repository<OrderSlip>) {}

  // #region own
  @Get(':id')
  async get(@CurrentUser() staff: Staff, @Param('id', ParseIntPipe) id: number): Promise<OrderSlip> {
    const slip = await this.slips.findOneBy({ id, takenBy: staff.name });
    if (!slip) {
      throw new NotFoundException('Không tìm thấy phiếu');
    }
    return slip;
  }
  // #endregion own
}
