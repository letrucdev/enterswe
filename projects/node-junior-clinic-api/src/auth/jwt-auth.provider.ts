import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { ROLES } from '../account/role.ts';
import type { Caller } from './caller.ts';

const CallerClaims = z.object({ sub: z.string().regex(/^\d+$/).transform(Number), role: z.enum(ROLES) });

/**
 * The library checks the signature, issuer, audience and expiry. No database is read here, so a request stays cheap
 * and a changed role reaches the caller with the next access token.
 */
@Injectable()
export class JwtAuth extends JwtBearerProvider<Caller> {
  constructor(registry: AuthenticationRegistry) {
    super({ realm: 'clinic-api' });
    registry.registerProvider(this);
  }

  validate(claims: JwtClaims): Caller | null {
    const { data } = CallerClaims.safeParse(claims);
    return data ? { id: data.sub, role: data.role } : null;
  }
}
