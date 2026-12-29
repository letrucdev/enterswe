import { expect, test } from 'vitest';
import { runScript } from './run-script.ts';

const run = (name: string) => runScript(`src/examples/logs/${name}.ts`);

test('one JSON object per line, without the phone number', async () => {
  const lines = (await run('json-log')).map((line) => JSON.parse(line) as Record<string, unknown>);
  expect(lines).toMatchObject([
    { level: 'log', context: 'Order', params: { orderId: 7, phone: '[REDACTED]' } },
    { level: 'warn', params: { ms: 900 } },
  ]);
});

test('each request keeps its own id across await', async () => {
  expect(await run('request-id')).toEqual(['A bắt đầu pha', 'B bắt đầu pha', 'B pha xong', 'A pha xong']);
});

test('only the chosen fields of an error are logged', async () => {
  const [whole, safe] = await run('safe-log');
  expect(whole).toContain('an@example.com');
  expect(safe).toBe('{"name":"Error","message":"duplicate key \\"uq_member_email\\""}');
});
