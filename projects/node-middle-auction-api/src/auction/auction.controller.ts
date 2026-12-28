import { Public } from '@nestjs/authentication';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { IdParam } from '../common/fields.ts';
import type { Page } from '../common/page.ts';
import { AuctionCatalog } from './auction-catalog.ts';
import type { AuctionResponse, AuctionSummary } from './auction.responses.ts';
import { SearchQuery } from './auction.schemas.ts';

@Public()
@Controller('api/v1/auctions')
export class AuctionController {
  constructor(private readonly catalog: AuctionCatalog) {}

  @Get()
  search(@Query({ schema: SearchQuery }) query: SearchQuery): Promise<Page<AuctionSummary>> {
    return this.catalog.search(query);
  }

  @Get(':id')
  find(@Param('id', { schema: IdParam }) id: number): Promise<AuctionResponse> {
    return this.catalog.find(id);
  }
}
