import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import { type Observable, tap } from 'rxjs';

// #region interceptor
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    console.log('3. interceptor, before');
    return next.handle().pipe(tap(() => console.log('6. interceptor, after')));
  }
}
// #endregion interceptor
