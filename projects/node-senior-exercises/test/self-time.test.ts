import { expect, test } from 'vitest';
import { selfTimes } from '../src/cpu-report/self-time.ts';

const node = (id: number, functionName: string) => ({ id, callFrame: { functionName, url: '', lineNumber: 0 } });

test('adds up the samples of a function, also when it was called from two places', () => {
  const nodes = [node(1, 'openCafe'), node(2, 'sum'), node(3, 'sum'), node(4, '')];
  const times = selfTimes({ nodes, samples: [1, 2, 3, 4], timeDeltas: [1_000, 2_000, 3_000, 4_000] });
  expect([...times]).toEqual([['openCafe', 1], ['sum', 5], ['(anonymous)', 4]]);
});
