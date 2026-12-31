import { ConfigurableModuleBuilder } from '@nestjs/common';

// #region options
export interface ReceiptNumberOptions {
  branch: string;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<ReceiptNumberOptions>().setClassMethodName('forRoot').build();
// #endregion options
