import { PasswordHasher } from '@nestjs/authentication';
import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { LoginModule } from '../../src/login/login.module.ts';

let app: INestApplication;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({ imports: [LoginModule] })
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();
  app = testingModule.createNestApplication({ logger: false });
  await app.init();
});

afterAll(() => app.close());

const http = () => request(app.getHttpServer() as Parameters<typeof request>[0]);
const post = (path: string, body: object) => http().post(path).send(body);
const me = (token: string) => http().get('/me').set('Authorization', `Bearer ${token}`);
const logIn = async () => {
  const { body } = await post('/login', { name: 'an', password: 'milk-coffee' }).expect(200);
  return body as { accessToken: string; refreshToken: string; expiresIn: number };
};
const decode = (part: string) => JSON.parse(Buffer.from(part, 'base64url').toString()) as Record<string, unknown>;

test('a token tells who is calling, and anyone can read it', async () => {
  const { accessToken, expiresIn } = await logIn();
  const [header, payload] = accessToken.split('.') as [string, string, string];
  console.log(decode(header), decode(payload), expiresIn);
  expect(decode(payload)).toMatchObject({ sub: 'an', iss: 'cafe-api', aud: 'cafe-app' });
  await me(accessToken).expect(200, { name: 'an', role: 'BARISTA' });
});

test('a changed payload no longer matches the signature', async () => {
  const { accessToken } = await logIn();
  const [header, payload, signature] = accessToken.split('.') as [string, string, string];
  const forged = Buffer.from(JSON.stringify({ ...decode(payload), sub: 'binh' })).toString('base64url');
  const refused = await me(`${header}.${forged}.${signature}`).expect(401);
  console.log(refused.body, refused.headers['www-authenticate']);
});

test('no token and a wrong password are refused', async () => {
  const { body } = await http().get('/me').expect(401);
  console.log(body);
  const wrongPassword = await post('/login', { name: 'an', password: 'wrong' }).expect(401);
  const unknownName = await post('/login', { name: 'chi', password: 'wrong' }).expect(401);
  expect(unknownName.body).toEqual(wrongPassword.body);
});

test('a refresh token works once, and a second use ends the session', async () => {
  const first = await logIn();
  const second = (await post('/refresh', { refreshToken: first.refreshToken }).expect(200)).body as typeof first;
  const reused = await post('/refresh', { refreshToken: first.refreshToken }).expect(401);
  console.log(reused.body);
  await post('/refresh', { refreshToken: second.refreshToken }).expect(401);
  await me(second.accessToken).expect(200);
});
