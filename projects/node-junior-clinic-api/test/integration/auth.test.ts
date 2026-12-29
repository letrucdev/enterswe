import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { type Clinic, PASSWORD, startClinic, type User } from '../support/clinic.ts';

let clinic: Clinic;

beforeAll(async () => {
  clinic = await startClinic();
});

afterAll(() => clinic.stop());

beforeEach(async () => {
  await clinic.clear();
  clinic.clock.set('2027-03-01T01:00:00Z');
});

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

const an = { email: 'an@example.com', password: PASSWORD, fullName: 'An' };
const post = (path: string, body: object, user?: User) => clinic.call('post', path, user).send(body);
const refresh = (refreshToken: string) => post('/auth/refresh', { refreshToken });

async function logIn(): Promise<Tokens> {
  await post('/auth/register', an).expect(201);
  const { body } = await post('/auth/login', { email: an.email, password: an.password }).expect(200);
  return body as Tokens;
}

test('AC-01: a request without a valid token is refused', async () => {
  for (const path of ['/appointments', '/doctors', '/slots?doctorId=1&date=2027-03-02']) {
    const response = await clinic.call('get', path).expect(401);
    expect(response.headers['www-authenticate']).toBe('Bearer realm="clinic-api"');
    expect(response.body).toMatchObject({ title: 'Unauthorized', status: 401 });
  }
  await clinic.call('get', '/appointments', { id: 1, email: '', token: 'not.a.token' }).expect(401);
});

test('a patient registers, logs in and reads their appointments', async () => {
  const registered = await post('/auth/register', { ...an, email: 'An@Example.com' }).expect(201);
  expect(registered.body).toEqual({ id: 1, email: 'an@example.com', fullName: 'An', role: 'PATIENT' });

  const login = await post('/auth/login', { email: 'AN@example.com', password: PASSWORD }).expect(200);
  expect(login.body).toEqual({
    accessToken: expect.any(String) as string,
    refreshToken: expect.any(String) as string,
    expiresInSeconds: 900,
  });
  const user = { id: 1, email: an.email, token: (login.body as Tokens).accessToken };
  const { body } = await clinic.call('get', '/appointments', user).expect(200);
  expect(body).toEqual({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });
});

test('BR-03: a role sent while registering is ignored', async () => {
  const { body } = await post('/auth/register', { ...an, role: 'RECEPTIONIST' }).expect(201);
  expect(body).toMatchObject({ role: 'PATIENT' });
});

test('BR-03: only a receptionist creates staff', async () => {
  const staff = { ...an, role: 'DOCTOR' };
  await post('/staff', staff, await clinic.user('PATIENT')).expect(403);
  await post('/staff', staff, await clinic.user('DOCTOR')).expect(403);
  const receptionist = await clinic.user('RECEPTIONIST');
  const { body } = await post('/staff', staff, receptionist).expect(201);
  expect(body).toMatchObject({ role: 'DOCTOR' });
  await post('/staff', { ...staff, role: 'PATIENT' }, receptionist).expect(400);

  const doctors = await clinic.call('get', '/doctors', receptionist).expect(200);
  expect(doctors.body).toContainEqual({ id: (body as { id: number }).id, fullName: 'An' });
});

test('BR-01: the same email in another case is taken, also when two register at once', async () => {
  await post('/auth/register', an).expect(201);
  const taken = await post('/auth/register', { ...an, email: 'AN@example.com' }).expect(409);
  expect(taken.body).toMatchObject({ code: 'EMAIL_EXISTS' });

  const response = await clinic.requestDuring(
    (manager) => manager.query(`INSERT INTO account (email, password_hash, full_name) VALUES ('b@example.com', 'x', 'B')`),
    () => post('/auth/register', { ...an, email: 'b@example.com' }),
  );
  expect(response.body).toMatchObject({ status: 409, code: 'EMAIL_EXISTS' });
});

test('BR-02: a password has 8 characters or more and at most 72 bytes', async () => {
  const register = (password: string, email: string) => post('/auth/register', { ...an, email, password });
  await register('1234567', 'a@example.com').expect(400);
  await register('a'.repeat(72), 'b@example.com').expect(201);
  await register('a'.repeat(73), 'c@example.com').expect(400);
  // 24 letters, but 75 bytes.
  await register(`${'ạ'.repeat(24)}abc`, 'd@example.com').expect(400);
});

test('an invalid request names every wrong field', async () => {
  const { body } = await post('/auth/register', { email: 'an', password: '1', fullName: '  ' }).expect(400);
  expect(body).toMatchObject({ code: 'VALIDATION_FAILED' });
  expect(Object.keys((body as { errors: object }).errors)).toEqual(['email', 'password', 'fullName']);
});

test('a wrong password and an unknown email give the same answer', async () => {
  await post('/auth/register', an).expect(201);
  const wrong = await post('/auth/login', { email: an.email, password: 'wrong-password' }).expect(401);
  const unknown = await post('/auth/login', { email: 'nobody@example.com', password: PASSWORD }).expect(401);
  expect(wrong.body).toMatchObject({ code: 'BAD_CREDENTIALS' });
  expect(unknown.body).toEqual(wrong.body);
});

test('an access token expires after 15 minutes', async () => {
  const user = await clinic.user('PATIENT');
  clinic.clock.set('2027-03-01T01:14:59Z');
  await clinic.call('get', '/appointments', user).expect(200);
  clinic.clock.set('2027-03-01T01:15:00Z');
  await clinic.call('get', '/appointments', user).expect(401);
});

// #region reuse
test('AC-07: using a refresh token twice ends the session', async () => {
  const first = await logIn();
  const second = (await refresh(first.refreshToken).expect(200)).body as Tokens;

  const reused = await refresh(first.refreshToken).expect(401);
  expect(reused.body).toMatchObject({ code: 'REFRESH_TOKEN_INVALID' });
  await refresh(second.refreshToken).expect(401);
});
// #endregion reuse

test('a session ends after seven days, also when it is refreshed', async () => {
  const first = await logIn();
  clinic.clock.set('2027-03-08T00:59:59Z');
  const second = (await refresh(first.refreshToken).expect(200)).body as Tokens;
  clinic.clock.set('2027-03-08T01:00:00Z');
  await refresh(second.refreshToken).expect(401);
});

test('a refreshed token carries the current role', async () => {
  const { refreshToken } = await logIn();
  await clinic.dataSource.query(`UPDATE account SET role = 'RECEPTIONIST'`);
  const { accessToken } = (await refresh(refreshToken).expect(200)).body as Tokens;
  const user = { id: 1, email: an.email, token: accessToken };
  await post('/staff', { ...an, email: 'b@example.com', role: 'DOCTOR' }, user).expect(201);
});

test('logging out ends the session, and an unknown token is refused', async () => {
  const { refreshToken } = await logIn();
  await post('/auth/logout', { refreshToken }).expect(204);
  await refresh(refreshToken).expect(401);
  await post('/auth/logout', { refreshToken: 'unknown' }).expect(401);
  await refresh('unknown').expect(401);
});

test('the database holds neither the password nor the refresh token', async () => {
  const { refreshToken } = await logIn();
  const stored = JSON.stringify([
    await clinic.dataSource.query('SELECT * FROM account'),
    await clinic.dataSource.query('SELECT * FROM login_session'),
    await clinic.dataSource.query('SELECT * FROM refresh_token'),
  ]);
  expect(stored).toContain(an.email);
  expect(stored).not.toContain(PASSWORD);
  expect(stored).not.toContain(refreshToken);
});

test('health is public, and every response carries a request id', async () => {
  const { default: request } = await import('supertest');
  const url = await clinic.app.getUrl();
  await request(url).get('/health/live').expect(200);
  const response = await request(url).get('/health/ready').expect(200);
  expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
});

test('broken JSON and unknown paths are answered as Problem Details', async () => {
  const broken = await clinic.call('post', '/auth/login').type('json').send('{"email":').expect(400);
  expect(broken.type).toBe('application/problem+json');
  const missing = await clinic.call('get', '/nothing').expect(404);
  expect(missing.type).toBe('application/problem+json');
});
