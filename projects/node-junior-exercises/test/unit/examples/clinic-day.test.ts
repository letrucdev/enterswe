import { expect, test } from 'vitest';
import { runScript } from './run-script.ts';

test('a day at the clinic starts at 17:00 UTC of the day before', async () => {
  expect(await runScript('src/examples/queries/clinic-day.ts')).toEqual([
    '2026-12-15T00:00:00+07:00[Asia/Ho_Chi_Minh]',
    '2026-12-14T17:00:00.000Z',
    '2026-12-16',
  ]);
});
