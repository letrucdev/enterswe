import { z } from 'zod';

const MIN_SECRET_LENGTH = 32;

/** An empty variable counts as a missing one. */
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((value) => value || undefined, schema.optional());

function isSecureOrLocal(url: string): boolean {
  const { protocol, hostname } = new URL(url);
  return protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}

export const Env = z
  .object({
    NODE_ENV: z.string().default('development'),
    PORT: z.coerce.number().int().min(0).max(65_535).default(8080),
    LOG_LEVEL: z.enum(['silent', 'error', 'warn', 'info', 'debug']).default('info'),
    DATABASE_URL: z.url().default('postgres://auction:auction@localhost:5437/auction'),
    REDIS_URL: z.url().default('redis://localhost:6379'),
    KAFKA_BROKERS: z
      .string()
      .default('localhost:9092')
      .transform((list) => list.split(',')),
    OIDC_ISSUER: z.url().default('http://localhost:9000/realms/auction'),
    OIDC_AUDIENCE: z.string().default('auction-api'),
    // Without it, the address follows Keycloak's layout. The library accepts plain http only on the same computer.
    OIDC_JWKS_URL: optional(z.url().refine(isSecureOrLocal, 'Must be https, or http on the same computer')),
    AUCTION_PAYMENT_GATEWAY_URL: optional(z.url()),
    // Anybody can confirm a payment of the fake gateway, so it is never the silent default.
    AUCTION_FAKE_PAYMENTS: z.stringbool().default(false),
    // No default on purpose: whoever knows it can report a payment that never happened.
    AUCTION_WEBHOOK_SECRET: z.string().min(MIN_SECRET_LENGTH),
  })
  .refine((env) => env.AUCTION_PAYMENT_GATEWAY_URL || env.AUCTION_FAKE_PAYMENTS, {
    path: ['AUCTION_PAYMENT_GATEWAY_URL'],
    error: 'Set it, or AUCTION_FAKE_PAYMENTS=true while developing',
  })
  .refine((env) => env.NODE_ENV !== 'production' || !env.AUCTION_FAKE_PAYMENTS, {
    path: ['AUCTION_FAKE_PAYMENTS'],
    error: 'Production needs a real payment gateway',
  });

export type Env = z.infer<typeof Env>;
