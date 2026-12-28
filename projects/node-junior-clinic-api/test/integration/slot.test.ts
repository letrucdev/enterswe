import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { type Clinic, startClinic, type User } from '../support/clinic.ts';

let clinic: Clinic;
let doctor: User;
let patient: User;

beforeAll(async () => {
  clinic = await startClinic();
});

afterAll(() => clinic.stop());

beforeEach(async () => {
  await clinic.clear();
  // 08:00 at the clinic.
  clinic.clock.set('2027-03-01T01:00:00Z');
  doctor = await clinic.user('DOCTOR');
  patient = await clinic.user('PATIENT');
});

const open = (startsAt: string, endsAt: string, user = doctor) =>
  clinic.call('post', '/slots', user).send({ startsAt, endsAt });
const freeOn = async (date: string) => {
  const { body } = await clinic.call('get', `/slots?doctorId=${doctor.id}&date=${date}`, patient).expect(200);
  return (body as { id: number }[]).map(({ id }) => id);
};

test('AC-02: a patient cannot open a slot', async () => {
  const { body } = await open('2027-03-02T02:00:00Z', '2027-03-02T02:30:00Z', patient).expect(403);
  expect(body).toMatchObject({ title: 'Forbidden', status: 403 });
});

test('AC-06: slots of one doctor do not overlap', async () => {
  await open('2027-03-02T02:00:00Z', '2027-03-02T02:30:00Z').expect(201);
  const overlap = await open('2027-03-02T02:15:00Z', '2027-03-02T02:45:00Z').expect(409);
  expect(overlap.body).toMatchObject({ code: 'SLOT_OVERLAP' });
  await open('2027-03-02T02:30:00Z', '2027-03-02T03:00:00Z').expect(201);
  await open('2027-03-02T02:15:00Z', '2027-03-02T02:45:00Z', await clinic.user('DOCTOR')).expect(201);
});

test('BR-04: a slot outside the opening hours or without a time zone is refused', async () => {
  const early = await open('2027-03-01T23:30:00Z', '2027-03-02T00:00:00Z').expect(400);
  expect(early.body).toMatchObject({ code: 'SLOT_TIME_INVALID' });
  const noZone = await open('2027-03-02T09:00:00', '2027-03-02T09:30:00').expect(400);
  expect(noZone.body).toMatchObject({ code: 'VALIDATION_FAILED' });
});

test('only the free slots of the day are listed, earliest first', async () => {
  const afternoon = await clinic.openSlot(doctor, '2027-03-02T08:00:00Z');
  const morning = await clinic.openSlot(doctor, '2027-03-02T02:00:00Z');
  const booked = await clinic.openSlot(doctor, '2027-03-02T03:00:00Z');
  const nextDay = await clinic.openSlot(doctor, '2027-03-03T00:00:00Z');
  const appointment = await clinic.book(patient, booked);

  expect(await freeOn('2027-03-02')).toEqual([morning, afternoon]);
  // 00:00 UTC on 3 March is 07:00 on 3 March at the clinic.
  expect(await freeOn('2027-03-03')).toEqual([nextDay]);

  await clinic.call('post', `/appointments/${appointment}/cancel`, patient).expect(200);
  expect(await freeOn('2027-03-02')).toEqual([morning, booked, afternoon]);

  clinic.clock.set('2027-03-02T02:00:01Z');
  patient = await clinic.logIn(patient);
  expect(await freeOn('2027-03-02')).toEqual([booked, afternoon]);
});

test('a wrong doctor id or day is refused', async () => {
  const { body } = await clinic.call('get', '/slots?doctorId=x&date=2027-02-30', patient).expect(400);
  expect(Object.keys((body as { errors: object }).errors)).toEqual(['doctorId', 'date']);
});

test('BR-14: a doctor deletes only their own slots, and only when nobody ever booked them', async () => {
  const unused = await clinic.openSlot(doctor, '2027-03-02T02:00:00Z');
  const used = await clinic.openSlot(doctor, '2027-03-02T03:00:00Z');
  const appointment = await clinic.book(patient, used);
  await clinic.call('post', `/appointments/${appointment}/cancel`, patient).expect(200);

  const remove = (id: number, user = doctor) => clinic.call('delete', `/slots/${id}`, user);
  await remove(unused, await clinic.user('DOCTOR')).expect(404);
  await remove(unused).expect(204);
  await remove(unused).expect(404);
  expect((await remove(used).expect(409)).body).toMatchObject({ code: 'SLOT_IN_USE' });
});
