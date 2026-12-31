import { Test } from '@nestjs/testing';
import { expect, test } from 'vitest';
import { ReceiptNumberModule } from '../src/examples/modules/receipt-number/receipt-number.module.ts';
import { ReceiptNumbers } from '../src/examples/modules/receipt-number/receipt-numbers.ts';

// #region sync
test('uses the branch of the application', async () => {
  const app = await Test.createTestingModule({
    imports: [ReceiptNumberModule.forRoot({ branch: 'HN' })],
  }).compile();
  const numbers = app.get(ReceiptNumbers);
  expect([numbers.next(), numbers.next()]).toEqual(['HN-1', 'HN-2']);
});
// #endregion sync

// #region async
test('takes the options from another provider', async () => {
  const app = await Test.createTestingModule({
    imports: [ReceiptNumberModule.forRootAsync({ useFactory: () => ({ branch: 'DN' }) })],
  }).compile();
  expect(app.get(ReceiptNumbers).next()).toBe('DN-1');
});
// #endregion async
