import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { DrinkModule } from '../../src/pipeline/drink.controller.ts';
import { PipelineModule } from '../../src/pipeline/pipeline.module.ts';

const log = vi.spyOn(console, 'log').mockImplementation(() => {});
let app: INestApplication;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({ imports: [PipelineModule, DrinkModule] }).compile();
  app = testingModule.createNestApplication();
  await app.init();
});

beforeEach(() => log.mockClear());
afterAll(() => app.close());

const http = () => request(app.getHttpServer() as Parameters<typeof request>[0]);
const order = (cups: string) => http().get(`/tickets?cups=${cups}`).set('x-staff', 'yes');
const lines = () => log.mock.calls.map(([line]) => line as string);

test('each part runs in its place', async () => {
  const response = await order('2').expect(200, { cups: 2 });
  expect(response.headers['x-request-id']).toBeDefined();
  expect(lines()).toEqual([
    '1. middleware',
    '2. guard',
    '3. interceptor, before',
    '4. pipe',
    '5. handler',
    '6. interceptor, after',
  ]);
});

test('a guard that says no stops everything after it', async () => {
  await http().get('/tickets?cups=abc').expect(403, {
    statusCode: 403,
    message: 'Forbidden resource',
    error: 'Forbidden',
  });
  expect(lines()).toEqual(['1. middleware', '2. guard']);
});

test('a pipe refuses bad input before the handler', async () => {
  const { body } = await order('0').expect(400);
  expect(body).toMatchObject({ message: 'cups must be a whole number, 1 or more' });
  expect(lines()).not.toContain('5. handler');
});

test('a filter turns an error into a response, and the second half of the interceptor is skipped', async () => {
  await order('9').expect(409, { code: 'SOLD_OUT' });
  expect(lines().slice(-2)).toEqual(['5. handler', 'filter']);
});

test('the schema of the parameter is checked by the built-in pipe', async () => {
  await http().post('/drinks').send({ name: 'Peach tea', price: 40000 }).expect(201, { name: 'Peach tea', price: 40000 });
  const { body } = await http().post('/drinks').send({ name: '', price: -1 }).expect(400);
  console.info(JSON.stringify(body));
});
