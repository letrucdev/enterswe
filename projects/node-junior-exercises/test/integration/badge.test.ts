import { TokenService } from '@nestjs/authentication';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { BadgeModule } from '../../src/badge/badge.module.ts';
import { RevokedBadges } from '../../src/badge/revoked-badges.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;

beforeAll(async () => {
  cafe = await startCafe({ imports: [BadgeModule] });
  cafe.clock.set('2027-03-01T01:00:00Z');
});

afterAll(() => cafe.app.close());

const http = () => request(cafe.app.getHttpServer() as Parameters<typeof request>[0]);
const newBadge = async () => (await cafe.app.get(TokenService).issue('an')).accessToken;
const me = (badge: string) => http().get('/shifts/me').set('Authorization', `Bearer ${badge}`);
const leave = (badge: string) => http().post('/shifts/leave').set('Authorization', `Bearer ${badge}`);

test('leaving ends this badge at once, and no other one', async () => {
  const [morning, evening] = [await newBadge(), await newBadge()];
  await me(morning).expect(200, { name: 'an' });
  await leave(morning).expect(204);
  await me(morning).expect(401);
  await me(evening).expect(200);
});

test('the list only keeps badges that could still be used', async () => {
  const badge = await newBadge();
  await leave(await newBadge()).expect(204);
  const count = () => cafe.dataSource.query('SELECT 1 FROM revoked_badge').then((rows: unknown[]) => rows.length);
  const revoked = cafe.app.get(RevokedBadges);

  cafe.clock.set('2027-03-01T01:14:59Z');
  await me(badge).expect(200);
  await revoked.deleteExpired();
  expect(await count()).toBeGreaterThan(0);

  cafe.clock.set('2027-03-01T01:15:00Z');
  await me(badge).expect(401); // The library allows no clock difference by default.
  await revoked.deleteExpired();
  expect(await count()).toBe(0);
});
