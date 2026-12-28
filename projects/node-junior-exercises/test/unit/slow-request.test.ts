import { setTimeout as sleep } from 'node:timers/promises';
import { ConflictException, Controller, Get, type INestApplication, Logger, UseInterceptors } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';
import { SlowRequestInterceptor } from '../../src/slow-request/slow-request.interceptor.ts';

@Controller('reports')
@UseInterceptors(SlowRequestInterceptor)
class ReportController {
  @Get('fast')
  fast(): string {
    return 'ok';
  }

  @Get('slow')
  async slow(): Promise<string> {
    await sleep(250);
    return 'ok';
  }

  @Get('broken')
  async broken(): Promise<string> {
    await sleep(250);
    throw new ConflictException();
  }
}

const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();
let app: INestApplication;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({ controllers: [ReportController] }).compile();
  app = testingModule.createNestApplication();
  await app.init();
});

afterEach(() => warn.mockClear());
afterAll(() => app.close());

const get = (path: string) => request(app.getHttpServer() as Parameters<typeof request>[0]).get(path);

test('a fast request leaves no trace', async () => {
  await get('/reports/fast').expect(200);
  expect(warn).not.toHaveBeenCalled();
});

test('a slow request is reported by the name of its handler, without the URL', async () => {
  await get('/reports/slow?phone=0900000000').expect(200);
  expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/^ReportController\.slow took \d+ ms$/));
});

test('a slow request that fails is reported too', async () => {
  await get('/reports/broken').expect(409);
  expect(warn).toHaveBeenCalledOnce();
});
