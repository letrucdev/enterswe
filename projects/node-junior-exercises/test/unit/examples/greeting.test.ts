import { Test } from '@nestjs/testing';
import request from 'supertest';
import { expect, test } from 'vitest';
import { Clock } from '../../../src/common/clock.ts';
import { Greeter } from '../../../src/examples/testing/greeter.ts';
import { GreetingController } from '../../../src/examples/testing/greeting.controller.ts';

// #region http
test('answers over HTTP', async () => {
  const testingModule = await Test.createTestingModule({ controllers: [GreetingController], providers: [Greeter, Clock] })
    .overrideProvider(Clock)
    .useValue({ now: () => new Date('2027-03-02T01:00:00Z') })
    .compile();
  const app = testingModule.createNestApplication();
  await app.init();

  const response = await request(app.getHttpServer() as Parameters<typeof request>[0]).get('/greeting');

  expect(response.body).toEqual({ text: 'Chào buổi sáng' });
  await app.close();
});
// #endregion http
