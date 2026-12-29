import type { INestApplication } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { FridgeHealthController } from '../../../src/examples/logs/fridge-health.ts';

let app: INestApplication;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({
    imports: [TerminusModule.forRoot({ logger: false })],
    controllers: [FridgeHealthController],
  }).compile();
  app = testingModule.createNestApplication({ logger: false });
  await app.init();
});

afterAll(() => app.close());

const get = () => request(app.getHttpServer() as Parameters<typeof request>[0]).get('/health');

test('200 while the fridge is cold, 503 when it is warm', async () => {
  const cold = await get().expect(200);
  console.log(cold.status, JSON.stringify(cold.body));
  expect(cold.body).toMatchObject({ details: { fridge: { status: 'up' } } });
  app.get(FridgeHealthController).temperature = 12;
  const warm = await get().expect(503);
  console.log(warm.status, JSON.stringify(warm.body));
});
