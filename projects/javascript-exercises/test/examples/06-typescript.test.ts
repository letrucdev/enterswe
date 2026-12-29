import { describe, expect, it } from 'vitest';
// @ts-expect-error The helper is plain JavaScript without types.
import { outputOf } from '../helpers/output-of.js';

const run = outputOf as (load: () => Promise<unknown>) => Promise<string[]>;

describe('lesson 6: TypeScript basics', () => {
  it('adds type annotations', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/annotations.ts'))).toEqual(['Peach tea 1 70000']);
  });

  it('types a callback', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/callback-type.ts'))).toEqual(['30000']);
  });

  it('loses the types at run time', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/erased.ts'))).toEqual(['string', '50000', '250005000']);
  });

  it('describes objects with interface and type', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/interfaces.ts'))).toEqual(['Iced black coffee L']);
  });

  it('narrows a union', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/union.ts'))).toEqual(['Cash: 50000 VND', 'Transfer: FT123']);
  });

  it('handles an optional property', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/optional.ts'))).toEqual(['Iced black coffee, less ice', 'Peach tea, no note']);
  });

  it('keeps the element type with a generic', async () => {
    expect(await run(() => import('../../src/examples/06-typescript/generics.ts'))).toEqual(['PEACH TEA 35000', 'undefined']);
  });
});
