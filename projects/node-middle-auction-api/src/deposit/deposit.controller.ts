import { CurrentUser } from '@nestjs/authentication';
import { Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { Caller } from '../auth/caller.ts';
import { IdParam } from '../common/fields.ts';
import { NewestFirstQuery, type Page } from '../common/page.ts';
import { type DepositPayment, type DepositResponse, DepositService } from './deposit.service.ts';

@Controller('api/v1')
export class DepositController {
  constructor(private readonly deposits: DepositService) {}

  @Get('auctions/:id/deposit')
  findOne(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<DepositResponse> {
    return this.deposits.findOne(caller, id);
  }

  @Post('auctions/:id/deposit')
  @HttpCode(200)
  open(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<DepositPayment> {
    return this.deposits.open(caller, id);
  }

  @Get('deposits')
  findMine(
    @CurrentUser() caller: Caller,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<DepositResponse>> {
    return this.deposits.findMine(caller, query);
  }
}
