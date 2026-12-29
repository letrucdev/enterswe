import { Test } from '@nestjs/testing';
import { expect, test } from 'vitest';
import { Clock } from '../../../src/common/clock.ts';
import { Greeter } from '../../../src/examples/testing/greeter.ts';

// #region override
test('says good morning at 8 in Vietnam', async () => {
  const testingModule = await Test.createTestingModule({ providers: [Greeter, Clock] })
    .overrideProvider(Clock)
    .useValue({ now: () => new Date('2027-03-02T01:00:00Z') })
    .compile();

  expect(testingModule.get(Greeter).greet()).toBe('Chào buổi sáng');
});
// #endregion override
