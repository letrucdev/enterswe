import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '../account/role.ts';
import type { Caller } from './caller.ts';

/** Limits a route to some roles. Without it, every signed-in user may call the route. */
export const Roles = Reflector.createDecorator<Role[]>();

/** Runs after the authentication guard, so the caller is known here. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowed = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!allowed) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest<{ user: Caller }>();
    if (!allowed.includes(user.role)) {
      throw new ForbiddenException('Vai trò của bạn không được làm việc này');
    }
    return true;
  }
}
