import { setTimeout as sleep } from 'node:timers/promises';
import { format } from 'node:util';
import { vi } from 'vitest';

/** Runs an example by importing it, and returns the lines that `node <file>` would print. */
export async function outputOf(load, waitMs = 0) {
  const lines = [];
  const spy = vi.spyOn(console, 'log').mockImplementation((...args) => lines.push(format(...args)));
  try {
    await load();
    await sleep(waitMs);
  } finally {
    spy.mockRestore();
  }
  return lines;
}
