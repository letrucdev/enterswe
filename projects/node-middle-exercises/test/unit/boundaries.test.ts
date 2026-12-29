import { ESLint } from 'eslint';
import { expect, test } from 'vitest';

/** The first check loads ESLint with the type information of the whole project. That takes long on a busy machine. */
const SLOW = { timeout: 60_000 };

const eslint = new ESLint({ ruleFilter: ({ ruleId }) => ruleId === 'no-restricted-imports' });

/** Checks a file that does not exist, at the place of one that does. */
async function complaints(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return result!.messages.map(({ message }) => message);
}

test('ordering cannot import the stamp cards', SLOW, async () => {
  const code = `import '../loyalty/index.ts';`;
  await expect(complaints('src/ordering/ordering.service.ts', code)).resolves.toEqual([
    expect.stringContaining('Ordering must not know the stamp cards.'),
  ]);
});

test('the stamp cards can import ordering, but only what it offers', SLOW, async () => {
  const file = 'src/loyalty/stamp-cards.ts';
  await expect(complaints(file, `import '../ordering/index.ts';`)).resolves.toEqual([]);
  await expect(complaints(file, `import '../ordering/order.entity.ts';`)).resolves.toEqual([
    expect.stringContaining('Import from index.ts.'),
  ]);
});
