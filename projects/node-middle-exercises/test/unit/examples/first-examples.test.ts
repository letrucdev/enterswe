import { ESLint } from 'eslint';
import { expect, test } from 'vitest';
import { Money } from '../../../src/examples/ddd/money.ts';
import { newVerifier } from '../../../src/examples/oidc/pkce.ts';
import { runExample } from '../../support/run-example.ts';

// The lessons show exactly these lines.
test.each([
  [
    'oidc/pkce',
    [
      'verifier:  dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
      'challenge: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    ],
  ],
  ['oidc/signature', ['true', 'false']],
  ['modules/main', ['Stock: the last croissant was taken', 'Menu: hide croissant']],
  ['ddd/money-demo', ['55000 45000', 'true', 'false']],
  ['ddd/order-demo', ['TOO_MANY_CUPS', 'ORDER_ALREADY_PAID', '4']],
  ['websocket/demo', ['Following order 12', 'Following order 13', 'Lan received: Order 12 is ready']],
  ['scaling/two-servers', ['Binh received: Order 12 is ready']],
  ['scaling/cup-screen', ['ready']],
  ['cache/stampede', ['Asked separately: 100', 'Waited together: 1']],
  ['cache/outage', ['Asking the database instead of Redis']],
])('%s', async (name, lines) => {
  await expect(runExample(name)).resolves.toEqual(lines);
});

test('every login gets its own verifier, long enough for PKCE', () => {
  const verifier = newVerifier();
  expect(verifier).toMatch(/^[\w-]{43}$/);
  expect(newVerifier()).not.toBe(verifier);
});

test('money cannot be negative or have a fraction', () => {
  expect(() => new Money(-1)).toThrow('MONEY_INVALID');
  expect(() => new Money(0.5)).toThrow('MONEY_INVALID');
});

test('only the two wrong imports are reported', async () => {
  const eslint = new ESLint({ overrideConfigFile: 'src/examples/modules/boundaries.config.js' });
  const results = await eslint.lintFiles('src/examples/modules');
  const complaints = results.flatMap(({ filePath, messages }) => messages.map(({ message }) => [filePath, message]));
  expect(complaints).toEqual([
    [expect.stringMatching(/shortcut\.ts$/), expect.stringContaining('Import from stock/index.ts.')],
    [expect.stringMatching(/peek\.ts$/), expect.stringContaining('The stock must not know the menu.')],
  ]);
});
