import { Module } from '@nestjs/common';
import { ConfigurableModuleClass } from './receipt-number.options.ts';
import { ReceiptNumbers } from './receipt-numbers.ts';

// #region module
@Module({ providers: [ReceiptNumbers], exports: [ReceiptNumbers] })
export class ReceiptNumberModule extends ConfigurableModuleClass {}
// #endregion module
