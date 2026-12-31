import { Inject, Injectable } from '@nestjs/common';
import { MODULE_OPTIONS_TOKEN, type ReceiptNumberOptions } from './receipt-number.options.ts';

// #region service
@Injectable()
export class ReceiptNumbers {
  private last = 0;

  constructor(@Inject(MODULE_OPTIONS_TOKEN) private readonly options: ReceiptNumberOptions) {}

  next(): string {
    return `${this.options.branch}-${++this.last}`;
  }
}
// #endregion service
