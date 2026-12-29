import { SchedulerRegistry } from '@nestjs/schedule';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { BirthdayCoupons } from '../../src/birthday/birthday-coupons.ts';
import { BirthdayModule } from '../../src/birthday/birthday.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
let coupons: BirthdayCoupons;

beforeAll(async () => {
  cafe = await startCafe({ imports: [BirthdayModule] });
  // The tests decide when the job runs.
  cafe.app.get(SchedulerRegistry).getCronJobs().forEach((job) => void job.stop());
  coupons = cafe.app.get(BirthdayCoupons);
});

afterAll(() => cafe.app.close());

beforeEach(async () => {
  await cafe.dataSource.query('TRUNCATE customer, birthday_coupon RESTART IDENTITY');
  await cafe.dataSource.query(`
    INSERT INTO customer (name, birthday) VALUES ('An', '1999-03-02'), ('Binh', '2001-03-02'), ('Chi', '2000-03-03')`);
});

const http = () => request(cafe.app.getHttpServer() as Parameters<typeof request>[0]);

// #region coupons
test('one coupon per customer and year, however often the job runs', async () => {
  // 00:30 on 2 March at the cafe, still 1 March in UTC.
  cafe.clock.set('2027-03-01T17:30:00Z');
  const given = await Promise.all([coupons.giveToday(), coupons.giveToday(), coupons.giveToday()]);
  expect(given.reduce((sum, count) => sum + count, 0)).toBe(2);
  expect(await coupons.giveToday()).toBe(0);

  cafe.clock.set('2028-03-02T01:00:00Z');
  expect(await coupons.giveToday()).toBe(2);
});

test('giving coupons records when the job last ran', async () => {
  cafe.clock.set('2027-03-02T01:00:00Z');
  await coupons.giveToday();
  expect(coupons.lastRunAt).toEqual(cafe.clock.now());
});
// #endregion coupons

// #region health
test('a job that stopped is visible, and the server still takes requests', async () => {
  cafe.clock.set('2027-03-02T01:00:00Z');
  await coupons.giveToday();
  cafe.clock.set('2027-03-03T02:00:00Z');
  await http().get('/health').expect(200);

  cafe.clock.set('2027-03-03T02:00:01Z');
  const { body } = await http().get('/health').expect(503);
  expect(body).toMatchObject({
    error: { birthdayCoupons: { status: 'down', lastRunAt: '2027-03-02T01:00:00.000Z' } },
  });
  await http().get('/health/ready').expect(200);
});
// #endregion health
