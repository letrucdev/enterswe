import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { SlowRequestInterceptor } from './slow-request.interceptor.ts';
import { ConfigurableModuleClass } from './slow-request.options.ts';

@Module({
  providers: [{ provide: APP_INTERCEPTOR, useClass: SlowRequestInterceptor }],
})
export class SlowRequestModule extends ConfigurableModuleClass {}
