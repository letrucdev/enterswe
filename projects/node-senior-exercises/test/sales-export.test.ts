import { PassThrough, Writable } from 'node:stream';
import { buffer } from 'node:stream/consumers';
import { gunzipSync } from 'node:zlib';
import { expect, test } from 'vitest';
import { exportSales, type Sale } from '../src/sales/sales-export.ts';

const MANY = 200_000;

/** Sales with random names, which gzip can hardly make smaller. */
class Till {
  read = 0;
  closed = false;

  async *sales(count: number): AsyncGenerator<Sale> {
    try {
      for (let id = 1; id <= count; id++) {
        this.read++;
        yield await Promise.resolve({ id, drink: crypto.randomUUID(), amount: 45_000 });
      }
    } finally {
      this.closed = true;
    }
  }
}

// #region content
test('writes a header and one line for each sale', async () => {
  async function* sales(): AsyncGenerator<Sale> {
    yield await Promise.resolve({ id: 1, drink: 'latte, less ice', amount: 45_000 });
    yield { id: 2, drink: '=1+1', amount: 20_000 };
  }
  const file = new PassThrough();
  const [content] = await Promise.all([buffer(file), exportSales(sales(), file)]);
  expect(gunzipSync(content).toString()).toBe(`id,drink,amount\n1,"latte, less ice",45000\n2,'=1+1,20000\n`);
});
// #endregion content

// #region slow
test('does not read ahead of a client that takes nothing', async () => {
  const till = new Till();
  const stuck = new Writable({ write: () => {} });
  const running = exportSales(till.sales(MANY), stuck);
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(till.read).toBeGreaterThan(0);
  expect(till.read).toBeLessThan(MANY / 10);
  stuck.destroy();
  await expect(running).rejects.toThrow();
  expect(till.closed).toBe(true);
});
// #endregion slow
