import type { Server } from 'node:http';
import { setTimeout } from 'node:timers/promises';
import { Controller, Get, type INestApplication, Logger, Param } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, expect, test, vi } from 'vitest';
import { type SlowRequest, SlowRequestModule, type SlowRequestOptions } from '../src/slow-request/index.ts';

@Controller('drinks')
class DrinkController {
  @Get('fast')
  fast() {
    return 'latte';
  }

  @Get(':name')
  async slow(@Param('name') name: string) {
    await setTimeout(name === 'very-slow' ? 1_050 : 120);
    if (name === 'broken') throw new Error('The machine is broken');
    return name;
  }
}

let app: INestApplication<Server>;
const reports: SlowRequest[] = [];

// #region reporter
class ListReporter {
  report(slow: SlowRequest) {
    reports.push(slow);
  }
}
// #endregion reporter

afterEach(async () => {
  vi.restoreAllMocks();
  await app.close();
  reports.length = 0;
});

// #region start
async function start(options: SlowRequestOptions) {
  const testing = await Test.createTestingModule({
    imports: [SlowRequestModule.forRootAsync({ useFactory: () => options, reporter: ListReporter })],
    controllers: [DrinkController],
  }).compile();
  app = testing.createNestApplication({ logger: false });
  await app.init();
}
// #endregion start

// #region tests
test('reports the route of a slow request, also when it fails', async () => {
  await start({ thresholdMs: 100 });
  await request(app.getHttpServer()).get('/drinks/latte').expect(200);
  await request(app.getHttpServer()).get('/drinks/broken').expect(500);
  await request(app.getHttpServer()).get('/drinks/fast').expect(200);
  expect(reports).toHaveLength(2);
  expect(reports[0]).toMatchObject({ method: 'GET', route: '/drinks/:name' });
  expect(reports[0]!.ms).toBeGreaterThanOrEqual(100);
});

test('waits for one second when there is no setting', async () => {
  await start({});
  await request(app.getHttpServer()).get('/drinks/latte').expect(200);
  expect(reports).toEqual([]);
  await request(app.getHttpServer()).get('/drinks/very-slow').expect(200);
  expect(reports).toHaveLength(1);
});

test('writes to the log when the application has no reporter', async () => {
  const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();
  const testing = await Test.createTestingModule({
    imports: [SlowRequestModule.forRoot({ thresholdMs: 100 })],
    controllers: [DrinkController],
  }).compile();
  app = testing.createNestApplication();
  await app.init();
  await request(app.getHttpServer()).get('/drinks/latte').expect(200);
  expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^GET \/drinks\/:name took \d+ ms$/));
});

test('forRoot accepts a reporter too', async () => {
  const testing = await Test.createTestingModule({
    imports: [SlowRequestModule.forRoot({ thresholdMs: 100, reporter: ListReporter })],
    controllers: [DrinkController],
  }).compile();
  app = testing.createNestApplication({ logger: false });
  await app.init();
  await request(app.getHttpServer()).get('/drinks/latte').expect(200);
  expect(reports).toHaveLength(1);
});

test.each([0, -5, Number.NaN])('does not start with a threshold of %s', async (thresholdMs) => {
  await expect(start({ thresholdMs })).rejects.toThrow();
});
// #endregion tests
