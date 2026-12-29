import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import type { IncomingMessage } from 'node:http';

// #region guard
/** Only shows where a guard runs. A header is not authentication: anyone can send it. */
@Injectable()
export class StaffGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    console.log('2. guard');
    const request = context.switchToHttp().getRequest<IncomingMessage>();
    return request.headers['x-staff'] === 'yes';
  }
}
// #endregion guard
