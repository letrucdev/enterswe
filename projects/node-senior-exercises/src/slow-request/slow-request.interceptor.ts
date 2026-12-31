import { type CallHandler, type ExecutionContext, Inject, Injectable, type NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { finalize, type Observable } from 'rxjs';
import { MODULE_OPTIONS_TOKEN, parseOptions, type SlowRequestOptions } from './slow-request.options.ts';
import { SlowRequestReporter } from './slow-request.reporter.ts';

@Injectable()
export class SlowRequestInterceptor implements NestInterceptor {
  private readonly thresholdMs: number;

  constructor(
    @Inject(MODULE_OPTIONS_TOKEN) options: SlowRequestOptions,
    private readonly reporter: SlowRequestReporter,
  ) {
    this.thresholdMs = parseOptions(options).thresholdMs;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const request = context.switchToHttp().getRequest<Request>();
    const route = (request.route as { path: string }).path;
    const start = performance.now();
    return next.handle().pipe(
      finalize(() => {
        const ms = performance.now() - start;
        if (ms >= this.thresholdMs) this.reporter.report({ method: request.method, route, ms });
      }),
    );
  }
}
