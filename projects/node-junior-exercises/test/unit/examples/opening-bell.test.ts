import { Test } from '@nestjs/testing';
import { expect, test, vi } from 'vitest';
import { BellModule, OpeningBell } from '../../../src/examples/jobs/opening-bell.ts';

test('the bell rings every second without being called', async () => {
  const app = (await Test.createTestingModule({ imports: [BellModule] }).compile()).createNestApplication();
  await app.init();
  await vi.waitFor(() => expect(app.get(OpeningBell).rings).toBeGreaterThanOrEqual(2), { timeout: 6_000 });
  await app.close();
}, 10_000);
