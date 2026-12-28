import { type CallHandler, type ExecutionContext, Injectable, Logger, type NestInterceptor } from '@nestjs/common';
import { finalize, type Observable } from 'rxjs';

const SLOW_AFTER_MS = 200;

@Injectable()
export class SlowRequestInterceptor implements NestInterceptor {
  private readonly logger = new Logger(SlowRequestInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startedAt = performance.now();
    return next.handle().pipe(
      finalize(() => {
        const elapsedMs = Math.round(performance.now() - startedAt);
        if (elapsedMs >= SLOW_AFTER_MS) {
          // Not the URL: it can hold a phone number or a token.
          this.logger.warn(`${context.getClass().name}.${context.getHandler().name} took ${elapsedMs} ms`);
        }
      }),
    );
  }
}
