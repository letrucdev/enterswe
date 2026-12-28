import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../config/env.ts';
import { type Caller, ROLES } from './caller.ts';

const KEYCLOAK_KEYS_PATH = '/protocol/openid-connect/certs';

const CallerClaims = z.object({
  sub: z.string().min(1).max(64),
  // Keycloak adds roles of its own, such as offline_access.
  realm_access: z.object({ roles: z.array(z.string()) }).optional(),
});

// #region provider
/**
 * The library checks the signature, issuer, audience and expiry, over HTTP and over Socket.IO. The public keys come
 * from the identity provider and are kept for ten minutes, so a request does not wait for it.
 */
@Injectable()
export class JwtAuth extends JwtBearerProvider<Caller> {
  constructor(registry: AuthenticationRegistry, config: ConfigService<Env, true>) {
    const issuer = config.get('OIDC_ISSUER', { infer: true });
    super({
      realm: 'auction-api',
      issuer,
      audience: config.get('OIDC_AUDIENCE', { infer: true }),
      jwks: config.get('OIDC_JWKS_URL', { infer: true }) ?? `${issuer}${KEYCLOAK_KEYS_PATH}`,
    });
    registry.registerProvider(this);
  }

  validate(claims: JwtClaims): Caller | null {
    const { data } = CallerClaims.safeParse(claims);
    if (!data) {
      return null;
    }
    const granted = data.realm_access?.roles ?? [];
    return { id: data.sub, roles: ROLES.filter((role) => granted.includes(role)) };
  }
}
// #endregion provider
