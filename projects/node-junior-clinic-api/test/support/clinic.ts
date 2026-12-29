import { PasswordHasher } from '@nestjs/authentication';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource, type EntityManager } from 'typeorm';
import { expect } from 'vitest';
import type { Role } from '../../src/account/role.ts';
import { AccountService } from '../../src/account/account.service.ts';
import { AppModule } from '../../src/app.module.ts';
import { Clock } from '../../src/common/clock.ts';
import { type Reminder, ReminderGateway } from '../../src/reminder/reminder.ts';

export const PASSWORD = 'long-enough-password';

export class MutableClock extends Clock {
  private instant = new Date();

  now(): Date {
    return new Date(this.instant);
  }

  set(iso: string): void {
    this.instant = new Date(iso);
  }
}

export class FakeGateway extends ReminderGateway {
  sent: Reminder[] = [];
  failing = false;

  send(reminder: Reminder): Promise<void> {
    if (this.failing) {
      return Promise.reject(new Error('The message service is down'));
    }
    this.sent.push(reminder);
    return Promise.resolve();
  }
}

export interface User {
  id: number;
  email: string;
  token: string;
}

/** Starts the real application. Only the clock, the message service and the cost of a password hash are replaced. */
export async function startClinic() {
  const clock = new MutableClock();
  const gateway = new FakeGateway();
  // #region replace
  const testingModule = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Clock)
    .useValue(clock)
    .overrideProvider(ReminderGateway)
    .useValue(gateway)
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();
  // #endregion replace
  const app = testingModule.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  app.get(SchedulerRegistry).getCronJobs().forEach((job) => void job.stop());

  const api = request(await app.getUrl());
  const dataSource = app.get(DataSource);
  let people = 0;

  function call(method: 'get' | 'post' | 'delete', path: string, user?: User) {
    const test = api[method](`/api/v1${path}`);
    return user ? test.set('Authorization', `Bearer ${user.token}`) : test;
  }

  /** Creates an account and logs in. The token lives 15 minutes on the test clock. */
  async function user(role: Role): Promise<User> {
    const person = { email: `person${++people}@example.com`, password: PASSWORD, fullName: `Person ${people}` };
    const accounts = app.get(AccountService);
    const { id, email } = await (role === 'PATIENT'
      ? accounts.registerPatient(person)
      : accounts.createStaff({ ...person, role }));
    return logIn({ id, email, token: '' });
  }

  /** Needed again after the clock moved by more than 15 minutes. */
  async function logIn(user: User): Promise<User> {
    const { body } = await call('post', '/auth/login').send({ email: user.email, password: PASSWORD }).expect(200);
    return { ...user, token: (body as { accessToken: string }).accessToken };
  }

  async function openSlot(doctor: User, startsAt: string, minutes = 30): Promise<number> {
    const endsAt = new Date(new Date(startsAt).getTime() + minutes * 60_000).toISOString();
    const { body } = await call('post', '/slots', doctor).send({ startsAt, endsAt }).expect(201);
    return (body as { id: number }).id;
  }

  async function book(patient: User, slotId: number): Promise<number> {
    const { body } = await call('post', '/appointments', patient).send({ slotId, reason: 'Headache' }).expect(201);
    return (body as { id: number }).id;
  }

  // #region request-during
  /**
   * Runs `write` in a transaction, sends the request, and commits only once the request waits for that transaction.
   * So the request has passed its own checks, and only the database can still refuse it.
   */
  async function requestDuring(write: (manager: EntityManager) => Promise<unknown>, send: () => request.Test) {
    let response!: Promise<request.Response>;
    await dataSource.transaction(async (manager) => {
      await write(manager);
      response = send().then((answer) => answer);
      await expect.poll(countWaiting, { timeout: 5_000 }).toBe(1);
    });
    return response;
  }
  // #endregion request-during

  async function countWaiting(): Promise<number> {
    const [row] = await dataSource.query<{ waiting: number }[]>(
      `SELECT count(*) AS waiting FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'`,
    );
    return row?.waiting ?? 0;
  }

  return {
    app,
    clock,
    gateway,
    dataSource,
    call,
    user,
    logIn,
    openSlot,
    book,
    requestDuring,
    async clear() {
      gateway.sent = [];
      gateway.failing = false;
      await dataSource.query('TRUNCATE account, login_session, refresh_token, time_slot, appointment RESTART IDENTITY');
    },
    async stop() {
      await app.close();
    },
  };
}

export type Clinic = Awaited<ReturnType<typeof startClinic>>;

