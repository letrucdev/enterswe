import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { ReminderJob } from '../../src/reminder/reminder.job.ts';
import { type Clinic, startClinic, type User } from '../support/clinic.ts';

let clinic: Clinic;
let doctor: User;
let patient: User;
let receptionist: User;

beforeAll(async () => {
  clinic = await startClinic();
});

afterAll(() => clinic.stop());

beforeEach(async () => {
  await clinic.clear();
  clinic.clock.set('2027-03-01T03:00:00Z');
  doctor = await clinic.user('DOCTOR');
  patient = await clinic.user('PATIENT');
  receptionist = await clinic.user('RECEPTIONIST');
});

const run = () => clinic.app.get(ReminderJob).sendForTomorrow();
const bookAt = async (startsAt: string) => clinic.book(patient, await clinic.openSlot(doctor, startsAt));
const sentIds = () => clinic.gateway.sent.map(({ appointmentId }) => appointmentId).sort((a, b) => a - b);

test('BR-12: booked appointments of tomorrow are reminded once', async () => {
  await bookAt('2027-03-01T08:00:00Z'); // today
  // 07:00 and 18:30 tomorrow at the clinic.
  const first = await bookAt('2027-03-02T00:00:00Z');
  const last = await bookAt('2027-03-02T11:30:00Z');
  await bookAt('2027-03-03T00:00:00Z'); // the day after
  const cancelled = await bookAt('2027-03-02T05:00:00Z');
  await clinic.call('post', `/appointments/${cancelled}/cancel`, patient).expect(200);

  await run();
  expect(sentIds()).toEqual([first, last]);
  expect(clinic.gateway.sent[0]).toMatchObject({ email: patient.email, startsAt: new Date('2027-03-02T00:00:00Z') });
  await run();
  expect(clinic.gateway.sent).toHaveLength(2);
});

test('AC-08: two jobs at once remind each appointment once', async () => {
  const ids = [];
  for (const hour of ['00', '01', '02', '03', '04', '05', '06', '07']) {
    ids.push(await bookAt(`2027-03-02T${hour}:00:00Z`));
  }
  await Promise.all([run(), run(), run()]);
  expect(sentIds()).toEqual(ids);
});

// #region skip-locked
test('AC-08: a job skips what another one is claiming, without waiting', async () => {
  const claimed = await bookAt('2027-03-02T02:00:00Z');
  const free = await bookAt('2027-03-02T03:00:00Z');
  await clinic.dataSource.transaction(async (manager) => {
    await manager.query('SELECT 1 FROM appointment WHERE id = $1 FOR UPDATE', [claimed]);
    await run();
    expect(sentIds()).toEqual([free]);
  });
});
// #endregion skip-locked

test('AC-09: a failed reminder is sent by the next run', async () => {
  const id = await bookAt('2027-03-02T02:00:00Z');
  clinic.gateway.failing = true;
  await run();
  expect(clinic.gateway.sent).toEqual([]);
  clinic.gateway.failing = false;
  await run();
  expect(sentIds()).toEqual([id]);
});

test('AC-11: a moved appointment is reminded again', async () => {
  const id = await bookAt('2027-03-02T02:00:00Z');
  await run();
  const slotId = await clinic.openSlot(doctor, '2027-03-02T04:00:00Z');
  await clinic.call('post', `/appointments/${id}/move`, receptionist).send({ slotId }).expect(200);
  await run();
  expect(sentIds()).toEqual([id, id]);
});
