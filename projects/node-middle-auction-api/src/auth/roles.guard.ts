import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Caller, Role } from './caller.ts';

/** Limits a route to one role. Without it, every signed-in user may call the route. */
export const RequireRole = Reflector.createDecorator<Role>();

/** Runs after the authentication guard, so the caller is known here. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride(RequireRole, [context.getHandler(), context.getClass()]);
    if (!required) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest<{ user: Caller }>();
    if (!user.roles.includes(required)) {
      throw new ForbiddenException('Vai trò của bạn không được làm việc này');
    }
    return true;
  }
}
