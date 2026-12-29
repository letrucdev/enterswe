import { TypeOrmModule } from '@nestjs/typeorm';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { MenuItem } from '../../src/menu/menu-item.entity.ts';
import { MenuService } from '../../src/menu/menu.service.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
let menu: MenuService;

beforeAll(async () => {
  cafe = await startCafe({ imports: [TypeOrmModule.forFeature([MenuItem])], providers: [MenuService] });
  menu = cafe.app.get(MenuService);
});

afterAll(() => cafe.app.close());

test('the second manager is refused and told the new price', async () => {
  const { id, version } = await cafe.dataSource.getRepository(MenuItem).save({ name: 'White coffee', price: 45_000 });

  expect(await menu.changePrice(id, 49_000, version)).toMatchObject({ price: 49_000, version: version + 1 });
  await expect(menu.changePrice(id, 39_000, version)).rejects.toMatchObject({
    status: 409,
    message: 'Someone else has already changed the price to 49000',
  });
  expect(await menu.changePrice(id, 39_000, version + 1)).toMatchObject({ price: 39_000 });
});

test('an unknown item is 404, not a conflict', async () => {
  await expect(menu.changePrice(99, 39_000, 1)).rejects.toMatchObject({ status: 404 });
});
