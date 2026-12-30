import { ConfigurableModuleBuilder, type Type } from '@nestjs/common';
import { z } from 'zod';
import { SlowRequestReporter } from './slow-request.reporter.ts';

const DEFAULT_THRESHOLD_MS = 1_000;

// #region schema
const Options = z.strictObject({ thresholdMs: z.number().positive().default(DEFAULT_THRESHOLD_MS) });

export type SlowRequestOptions = z.input<typeof Options>;

/** @throws ZodError at startup, so that a wrong setting never reaches production unseen */
export const parseOptions = (options: SlowRequestOptions) => Options.parse(options);
// #endregion schema

// #region builder
interface Extras {
  /** A class of the application that gets the reports instead. */
  reporter?: Type<Pick<SlowRequestReporter, 'report'>>;
}

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } = new ConfigurableModuleBuilder<SlowRequestOptions>()
  .setClassMethodName('forRoot')
  .setExtras<Extras>({ reporter: undefined }, (module, { reporter = SlowRequestReporter }) => ({
    ...module,
    providers: [...(module.providers ?? []), { provide: SlowRequestReporter, useClass: reporter }],
  }))
  .build();
// #endregion builder
