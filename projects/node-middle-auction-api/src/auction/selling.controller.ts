import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import type { Caller } from '../auth/caller.ts';
import { IdParam } from '../common/fields.ts';
import { NewestFirstQuery, type Page } from '../common/page.ts';
import type { AuctionResponse, AuctionSummary } from './auction.responses.ts';
import { AuctionRequest } from './auction.schemas.ts';
import { SellingService } from './selling.service.ts';

@Controller('api/v1/my-auctions')
export class SellingController {
  constructor(private readonly selling: SellingService) {}

  @Get()
  findMine(
    @CurrentUser() caller: Caller,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<AuctionSummary>> {
    return this.selling.findMine(caller, query);
  }

  @Post()
  create(
    @CurrentUser() caller: Caller,
    @Body({ schema: AuctionRequest }) request: AuctionRequest,
  ): Promise<AuctionResponse> {
    return this.selling.create(caller, request);
  }

  @Get(':id')
  findOne(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<AuctionResponse> {
    return this.selling.findOne(caller, id);
  }

  @Put(':id')
  edit(
    @CurrentUser() caller: Caller,
    @Param('id', { schema: IdParam }) id: number,
    @Body({ schema: AuctionRequest }) request: AuctionRequest,
  ): Promise<AuctionResponse> {
    return this.selling.edit(caller, id, request);
  }

  @Post(':id/publish')
  @HttpCode(200)
  publish(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<AuctionResponse> {
    return this.selling.publish(caller, id);
  }
}
