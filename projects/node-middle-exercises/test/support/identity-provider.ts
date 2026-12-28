import { createSign, generateKeyPairSync } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

const KEY_ID = 'test-key';
const FIVE_MINUTES = 300;

export interface TokenOptions {
  audience?: string;
  lifetimeSeconds?: number;
  username?: string;
}

/** Stands in for Keycloak: publishes one key and signs access tokens with it. */
async function startIdentityProvider() {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const keys = [{ ...publicKey.export({ format: 'jwk' }), kid: KEY_ID, alg: 'RS256', use: 'sig' }];
  const server = createServer((_request, response) => {
    response.setHeader('content-type', 'application/json').end(JSON.stringify({ keys }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  server.unref();
  const issuer = `http://127.0.0.1:${(server.address() as AddressInfo).port}/realms/cafe`;

  function token(userId: string, options: TokenOptions = {}): string {
    const { audience = 'cafe-api', lifetimeSeconds = FIVE_MINUTES, username = userId } = options;
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      iss: issuer,
      sub: userId,
      aud: audience,
      iat: now,
      exp: now + lifetimeSeconds,
      preferred_username: username,
    };
    const content = [{ alg: 'RS256', typ: 'JWT', kid: KEY_ID }, claims]
      .map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
      .join('.');
    return `${content}.${createSign('RSA-SHA256').update(content).sign(privateKey, 'base64url')}`;
  }

  return { issuer, token };
}

/** Started once per test file. */
export const identity = await startIdentityProvider();
