import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { CafeAuthModule } from '../../src/auth/cafe-auth.ts';
import { ProfileModule } from '../../src/profile/profile.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';
import { identity, type TokenOptions } from '../support/identity-provider.ts';

let cafe: Cafe;
beforeAll(async () => {
  process.env.OIDC_ISSUER = identity.issuer;
  cafe = await startCafe({ imports: [CafeAuthModule, ProfileModule] });
});
afterAll(() => cafe?.app.close());

const show = (id: string, options?: TokenOptions) =>
  request(cafe.app.getHttpServer() as App)
    .get('/profile')
    .set('Authorization', `Bearer ${identity.token(id, options)}`);

test('ten first requests at once create one profile', async () => {
  // Opens the connections first. Otherwise one request is done before the others have a connection.
  await Promise.all(Array.from({ length: 10 }, () => cafe.dataSource.query('SELECT pg_sleep(0.1)')));
  const answers = await Promise.all(Array.from({ length: 10 }, () => show('lan', { username: 'Lan' }).expect(200)));
  expect(answers.map(({ body }) => body as unknown)).toEqual(Array(10).fill({ id: 'lan', nickname: 'Lan' }));
  await expect(cafe.dataSource.query('SELECT * FROM customer_profile')).resolves.toHaveLength(1);
});

test('a later login does not undo a chosen nickname', async () => {
  await request(cafe.app.getHttpServer() as App)
    .put('/profile')
    .set('Authorization', `Bearer ${identity.token('minh')}`)
    .send({ nickname: 'Minh coffee' })
    .expect(200);
  const { body } = await show('minh', { username: 'minh.tran' }).expect(200);
  expect(body).toEqual({ id: 'minh', nickname: 'Minh coffee' });
});

test('a token for another application is refused', () => show('lan', { audience: 'other-app' }).expect(401));
test('an expired token is refused', () => show('lan', { lifetimeSeconds: -120 }).expect(401));
