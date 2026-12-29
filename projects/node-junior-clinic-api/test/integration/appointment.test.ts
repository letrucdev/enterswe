import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { type Clinic, startClinic, type User } from '../support/clinic.ts';

const NINE = '2027-03-02T02:00:00Z';
const TEN = '2027-03-02T03:00:00Z';

let clinic: Clinic;
let doctor: User;
let patient: User;
let receptionist: User;
let slot: number;

beforeAll(async () => {
  clinic = await startClinic();
});

afterAll(() => clinic.stop());

beforeEach(async () => {
  await clinic.clear();
  clinic.clock.set('2027-03-01T01:00:00Z');
  doctor = await clinic.user('DOCTOR');
  patient = await clinic.user('PATIENT');
  receptionist = await clinic.user('RECEPTIONIST');
  slot = await clinic.openSlot(doctor, NINE);
});

const book = (slotId: number, user = patient) =>
  clinic.call('post', '/appointments', user).send({ slotId, reason: 'Headache' });
const act = (id: number, action: string, user: User, body: object = {}) =>
  clinic.call('post', `/appointments/${id}/${action}`, user).send(body);
const list = async (user: User, query = '') => {
  const { body } = await clinic.call('get', `/appointments?${query}`, user).expect(200);
  return body as { items: { id: number }[]; totalItems: number; totalPages: number };
};
const idsFor = async (user: User, query = '') => (await list(user, query)).items.map(({ id }) => id);

test('UC-04: a patient books a free slot', async () => {
  const { body } = await book(slot).expect(201);
  expect(body).toEqual({
    id: 1,
    status: 'BOOKED',
    slotId: slot,
    startsAt: '2027-03-02T02:00:00.000Z',
    endsAt: '2027-03-02T02:30:00.000Z',
    doctorName: expect.any(String) as string,
    patientName: expect.any(String) as string,
    reason: 'Headache',
    resultNote: null,
  });
  const reloaded = await clinic.call('get', '/appointments/1', patient).expect(200);
  expect(reloaded.body).toEqual(body);
});

test('booking checks the request, the slot and the time', async () => {
  const { body } = await clinic.call('post', '/appointments', patient).send({ slotId: 'x', reason: ' ' }).expect(400);
  expect(Object.keys((body as { errors: object }).errors)).toEqual(['slotId', 'reason']);
  expect((await book(99).expect(404)).body).toMatchObject({ code: 'SLOT_NOT_FOUND' });
  await book(slot, doctor).expect(403);

  clinic.clock.set(NINE);
  patient = await clinic.logIn(patient);
  expect((await book(slot).expect(409)).body).toMatchObject({ code: 'SLOT_STARTED' });
});

test('AC-03: of two patients booking at once, one gets the slot', async () => {
  const other = await clinic.user('PATIENT');
  const responses = await Promise.all([book(slot), book(slot, other)]);
  expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
  expect(responses.find(({ status }) => status === 409)?.body).toMatchObject({ code: 'SLOT_TAKEN' });
});

// #region index
test('AC-03: a booking that passed the check is still refused by the index', async () => {
  const other = await clinic.user('PATIENT');
  const response = await clinic.requestDuring(
    (manager) =>
      manager.query('INSERT INTO appointment (slot_id, patient_id, reason) VALUES ($1, $2, $3)', [slot, other.id, 'Cough']),
    () => book(slot),
  );
  expect(response.body).toMatchObject({ status: 409, code: 'SLOT_TAKEN' });
});
// #endregion index

// #region ownership
test('AC-04: the appointment of another patient or doctor looks missing', async () => {
  const id = await clinic.book(patient, slot);
  const otherPatient = await clinic.user('PATIENT');
  const otherDoctor = await clinic.user('DOCTOR');
  const missing = await clinic.call('get', '/appointments/99', patient).expect(404);

  const seen = await clinic.call('get', `/appointments/${id}`, otherPatient).expect(404);
  expect(seen.body).toEqual(missing.body);
  await act(id, 'cancel', otherPatient).expect(404);
  await clinic.call('get', `/appointments/${id}`, otherDoctor).expect(404);
  clinic.clock.set(TEN);
  await act(id, 'complete', await clinic.logIn(otherDoctor), { resultNote: 'Healthy' }).expect(404);
});
// #endregion ownership

test('BR-11: the list shows what the user may see', async () => {
  const other = await clinic.user('PATIENT');
  const otherDoctor = await clinic.user('DOCTOR');
  const mine = await clinic.book(patient, slot);
  const theirs = await clinic.book(other, await clinic.openSlot(otherDoctor, TEN));

  expect(await idsFor(patient)).toEqual([mine]);
  expect(await idsFor(other)).toEqual([theirs]);
  expect(await idsFor(doctor)).toEqual([mine]);
  expect(await idsFor(otherDoctor)).toEqual([theirs]);
  expect(await idsFor(receptionist)).toEqual([mine, theirs]);
});

test('AC-10: days are counted at the clinic, not in UTC', async () => {
  // 07:30 on 3 March at the clinic is 00:30 UTC. 18:30 on 2 March is 11:30 UTC.
  const earlyOnThird = await clinic.book(patient, await clinic.openSlot(doctor, '2027-03-03T00:30:00Z'));
  const lateOnSecond = await clinic.book(patient, await clinic.openSlot(doctor, '2027-03-02T11:30:00Z'));
  // The opening hours never cross midnight in UTC, so one row is put at 06:00 on 3 March, which is 2 March in UTC.
  const [early] = await clinic.dataSource.query<{ id: number }[]>(
    `INSERT INTO time_slot (doctor_id, starts_at, ends_at)
     VALUES ($1, '2027-03-02T23:00Z', '2027-03-02T23:30Z') RETURNING id`,
    [doctor.id],
  );
  const beforeOpening = await clinic.book(patient, early!.id);

  expect(await idsFor(patient, 'to=2027-03-02')).toEqual([lateOnSecond]);
  expect(await idsFor(patient, 'from=2027-03-03&to=2027-03-03')).toEqual([beforeOpening, earlyOnThird]);
});

test('the list is filtered by status and split into pages, with the same number of queries for any size', async () => {
  const ids: number[] = [];
  for (const hour of ['03', '04', '05']) {
    ids.push(await clinic.book(patient, await clinic.openSlot(doctor, `2027-03-02T${hour}:00:00Z`)));
  }
  await act(ids[0]!, 'cancel', patient).expect(200);

  expect(await idsFor(patient, 'status=CANCELLED')).toEqual([ids[0]]);
  expect(await list(patient, 'page=1&size=2')).toMatchObject({ items: [{ id: ids[2] }], totalItems: 3, totalPages: 2 });
  for (const query of ['size=51', 'size=0', 'page=-1', 'status=DONE', 'from=2027-13-01']) {
    await clinic.call('get', `/appointments?${query}`, patient).expect(400);
  }

  const logQuery = vi.fn();
  const quiet = () => undefined;
  const { logger } = clinic.dataSource;
  clinic.dataSource.logger = {
    logQuery,
    logQueryError: quiet,
    logQuerySlow: quiet,
    logSchemaBuild: quiet,
    logMigration: quiet,
    log: quiet,
  };
  try {
    await list(patient, 'size=1');
    const forOne = logQuery.mock.calls.length;
    await list(patient, 'size=3');
    expect(forOne).toBeGreaterThan(0);
    expect(logQuery).toHaveBeenCalledTimes(forOne * 2);
  } finally {
    clinic.dataSource.logger = logger;
  }
});

test('AC-05: a patient cancels until 12 hours before, a receptionist at any time', async () => {
  const id = await clinic.book(patient, slot);
  clinic.clock.set('2027-03-01T13:00:00Z');
  patient = await clinic.logIn(patient);
  expect((await act(id, 'cancel', patient).expect(200)).body).toMatchObject({ status: 'CANCELLED' });
  expect((await act(id, 'cancel', patient).expect(409)).body).toMatchObject({ code: 'APPOINTMENT_CLOSED' });

  const again = await clinic.book(patient, slot);
  clinic.clock.set('2027-03-01T15:00:00Z');
  expect((await act(again, 'cancel', await clinic.logIn(patient)).expect(409)).body).toMatchObject({
    code: 'CANCEL_TOO_LATE',
  });
  await act(again, 'cancel', await clinic.logIn(doctor)).expect(403);
  await act(again, 'cancel', await clinic.logIn(receptionist)).expect(200);
});

test('UC-06: only a receptionist moves an appointment, and only to a free slot', async () => {
  const id = await clinic.book(patient, slot);
  const free = await clinic.openSlot(doctor, TEN);
  const taken = await clinic.openSlot(doctor, '2027-03-02T04:00:00Z');
  await clinic.book(await clinic.user('PATIENT'), taken);

  await act(id, 'move', patient, { slotId: free }).expect(403);
  expect((await act(id, 'move', receptionist, { slotId: taken }).expect(409)).body).toMatchObject({ code: 'SLOT_TAKEN' });
  const { body } = await act(id, 'move', receptionist, { slotId: free }).expect(200);
  expect(body).toMatchObject({ slotId: free, startsAt: '2027-03-02T03:00:00.000Z' });
  // The old slot is free again.
  await book(slot).expect(201);

  await act(id, 'cancel', receptionist).expect(200);
  // UC-06 looks at the appointment first, so a closed one is reported even when the slot does not exist.
  expect((await act(id, 'move', receptionist, { slotId: 99 }).expect(409)).body).toMatchObject({
    code: 'APPOINTMENT_CLOSED',
  });
});

test('UC-07: the doctor records the result once the slot has started', async () => {
  const id = await clinic.book(patient, slot);
  expect((await act(id, 'complete', doctor, { resultNote: 'Healthy' }).expect(409)).body).toMatchObject({
    code: 'APPOINTMENT_NOT_STARTED',
  });
  clinic.clock.set(NINE);
  doctor = await clinic.logIn(doctor);
  await act(id, 'complete', doctor, { resultNote: '' }).expect(400);
  const { body } = await act(id, 'complete', doctor, { resultNote: 'Healthy' }).expect(200);
  expect(body).toMatchObject({ status: 'COMPLETED', resultNote: 'Healthy' });
});

// #region stale
test('D-07: a change based on an old version is refused', async () => {
  const id = await clinic.book(patient, slot);
  const free = await clinic.openSlot(doctor, TEN);
  const response = await clinic.requestDuring(
    (manager) => manager.query(`UPDATE appointment SET status = 'CANCELLED', version = version + 1 WHERE id = $1`, [id]),
    () => act(id, 'move', receptionist, { slotId: free }),
  );
  expect(response.body).toMatchObject({ status: 409, code: 'DATA_CONFLICT' });
  const { body } = await clinic.call('get', `/appointments/${id}`, patient).expect(200);
  expect(body).toMatchObject({ status: 'CANCELLED', slotId: slot });
});
// #endregion stale
