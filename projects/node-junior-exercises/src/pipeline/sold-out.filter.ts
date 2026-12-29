import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common';

interface Reply {
  status(code: number): { json(body: unknown): void };
}

// #region filter
export class SoldOutError extends Error {}

@Catch(SoldOutError)
export class SoldOutFilter implements ExceptionFilter {
  catch(_error: SoldOutError, host: ArgumentsHost): void {
    console.log('filter');
    const response = host.switchToHttp().getResponse<Reply>();
    response.status(409).json({ code: 'SOLD_OUT' });
  }
}
// #endregion filter
