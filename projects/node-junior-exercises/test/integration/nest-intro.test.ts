import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, expect, test } from 'vitest';
import { DrinkCount, DrinkCountModule } from '../../src/nest-intro/drink-count.ts';
import { PriceModule } from '../../src/nest-intro/price.module.ts';
import { SpecialModule } from '../../src/nest-intro/special.module.ts';
import { SpecialService } from '../../src/nest-intro/special.service.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe | undefined;

afterEach(async () => {
  await cafe?.app.close();
  cafe = undefined;
});

const get = (app: Cafe['app'], path: string) => request(app.getHttpServer() as Parameters<typeof request>[0]).get(path);

test('the controller answers with what the service gives', async () => {
  cafe = await startCafe({ imports: [SpecialModule, PriceModule] });
  await get(cafe.app, '/specials/today').expect(200, { drink: 'White coffee' });
  await get(cafe.app, '/prices/coffee').expect(200, { price: 20_000 });
  expect(cafe.app.get(SpecialService)).toBe(cafe.app.get(SpecialService));
});

test('a repository is injected', async () => {
  cafe = await startCafe({ imports: [DrinkCountModule] });
  await cafe.dataSource.query(`INSERT INTO menu_item (name, price) VALUES ('Peach tea', 40000), ('White coffee', 45000)`);
  expect(await cafe.app.get(DrinkCount).count()).toBe(2);
});

test('a provider that a module does not get is refused at startup', async () => {
  @Injectable()
  class Board {
    constructor(readonly specials: SpecialService) {}
  }
  @Module({ providers: [Board] })
  class BoardModule {}

  await expect(Test.createTestingModule({ imports: [BoardModule] }).compile()).rejects.toThrow(
    "Nest can't resolve dependencies of the Board (?)",
  );
});
