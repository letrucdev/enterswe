import {
  AuthenticationModule,
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { Injectable, Module } from '@nestjs/common';
import { z } from 'zod';

export interface Customer {
  id: string;
  /** What the person chose at the identity provider. */
  username: string;
}

const Claims = z.object({ sub: z.string().min(1).max(64), preferred_username: z.string().min(1).max(80) });

// #region auth
@Injectable()
export class CafeAuth extends JwtBearerProvider<Customer> {
  constructor(registry: AuthenticationRegistry) {
    const issuer = process.env.OIDC_ISSUER ?? 'http://localhost:9000/realms/cafe';
    super({ realm: 'cafe-api', issuer, audience: 'cafe-api', jwks: `${issuer}/protocol/openid-connect/certs` });
    registry.registerProvider(this);
  }

  validate(claims: JwtClaims): Customer | null {
    const { data } = Claims.safeParse(claims);
    return data ? { id: data.sub, username: data.preferred_username } : null;
  }
}
// #endregion auth

@Module({ imports: [AuthenticationModule.forRoot({ globalGuard: true })], providers: [CafeAuth] })
export class CafeAuthModule {}
