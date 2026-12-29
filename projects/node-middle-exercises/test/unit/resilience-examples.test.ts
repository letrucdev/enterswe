import { setTimeout } from 'node:timers/promises';
import { ResilienceError, ResilienceModule, ResilienceService } from '@nestjs/resilience';
import { Test } from '@nestjs/testing';
import { expect, test } from 'vitest';
import { stockLabel } from '../../src/examples/resilience/stock-label.ts';
import { Supplier } from '../../src/examples/resilience/supplier.ts';
import { fixedWindow, slidingWindow } from '../../src/examples/resilience/windows.ts';

test('three calls that hang open the breaker, a good answer closes it', async () => {
  const testingModule = await Test.createTestingModule({ imports: [ResilienceModule.forRoot({})] }).compile();
  const supplier = new Supplier(testingModule.get(ResilienceService));
  // #region calls
  let calls = 0;
  const hang = (signal: AbortSignal) => {
    calls++;
    return setTimeout(5_000, 'too late', { signal });
  };
  const codes: string[] = [];
  for (let n = 1; n <= 5; n++) {
    const started = performance.now();
    await supplier.ask(hang).catch((error: ResilienceError) => codes.push(error.code));
    console.log(`call ${n}: ${codes.at(-1)}, waited ${Math.round((performance.now() - started) / 100) * 100} ms`);
  }
  console.log(`real calls: ${calls}`);
  await setTimeout(1_000);
  console.log(await supplier.ask(() => Promise.resolve('in stock')));
  // #endregion calls
  expect(codes).toEqual(['TIMEOUT', 'TIMEOUT', 'TIMEOUT', 'CIRCUIT_OPEN', 'CIRCUIT_OPEN']);
  expect(calls).toBe(3);
});

test('the fallback answers when the supplier does not', async () => {
  const testingModule = await Test.createTestingModule({ imports: [ResilienceModule.forRoot({})] }).compile();
  const resilience = testingModule.get(ResilienceService);
  const labels = [
    await stockLabel(resilience, () => Promise.resolve('in stock')),
    await stockLabel(resilience, () => Promise.reject(new Error('no network'))),
  ];
  console.log(labels);
  expect(labels).toEqual(['in stock', 'unknown']);
});

test('a fixed window lets twice the limit through at its edge', () => {
  // #region edge
  const times = [...Array<number>(10).fill(9_900), ...Array<number>(10).fill(10_100)];
  const passed = [fixedWindow(times, 10, 10_000), slidingWindow(times, 10, 10_000)];
  // #endregion edge
  console.log(`fixed window: ${passed[0]}, sliding window: ${passed[1]}`);
  expect(passed).toEqual([20, 10]);
});
