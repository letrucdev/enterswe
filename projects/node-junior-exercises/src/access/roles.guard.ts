import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role, Staff } from '../login/accounts.ts';

// #region guard
export const Roles = Reflector.createDecorator<Role[]>();

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowed = this.reflector.get(Roles, context.getHandler());
    const { user } = context.switchToHttp().getRequest<{ user: Staff }>();
    if (allowed && !allowed.includes(user.role)) {
      throw new ForbiddenException();
    }
    return true;
  }
}
// #endregion guard
