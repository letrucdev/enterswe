import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { RevokedBadges } from './revoked-badges.ts';

export interface Barista {
  name: string;
  badge: { id: string; expiresAt: Date };
}

const BadgeClaims = z.object({ sub: z.string(), jti: z.string(), exp: z.number() });

@Injectable()
export class BadgeAuth extends JwtBearerProvider<Barista> {
  constructor(
    registry: AuthenticationRegistry,
    private readonly revoked: RevokedBadges,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate(claims: JwtClaims): Promise<Barista | null> {
    const { data } = BadgeClaims.safeParse(claims);
    if (!data || (await this.revoked.contains(data.jti))) {
      return null;
    }
    return { name: data.sub, badge: { id: data.jti, expiresAt: new Date(data.exp * 1000) } };
  }
}
