import { Controller, Get, Module } from '@nestjs/common';
import { HappyHourPriceList, PriceList } from './price-list.ts';

// #region price-controller
@Controller('prices')
class PriceController {
  constructor(private readonly prices: PriceList) {}

  @Get('coffee')
  coffee(): { price: number } {
    return { price: this.prices.priceOfCoffee() };
  }
}
// #endregion price-controller

// #region price-module
@Module({
  controllers: [PriceController],
  providers: [{ provide: PriceList, useClass: HappyHourPriceList }],
})
export class PriceModule {}
// #endregion price-module
