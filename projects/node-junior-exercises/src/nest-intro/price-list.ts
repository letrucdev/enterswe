import { Injectable } from '@nestjs/common';

// #region price-list
export abstract class PriceList {
  abstract priceOfCoffee(): number;
}

@Injectable()
export class HappyHourPriceList extends PriceList {
  priceOfCoffee(): number {
    return 20_000;
  }
}
// #endregion price-list
