import { Outbox, OutboxRelay } from '@nestjs/outbox';
import type { EntityManager } from 'typeorm';
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { MEMBER_JOINED, Members } from '../../src/welcome/members.ts';
import { WelcomeModule } from '../../src/welcome/welcome.module.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
beforeAll(async () => {
  cafe = await startCafe({ imports: [WelcomeModule] });
});
afterAll(() => cafe?.app.close());

const count = async (table: string) => {
  const [row] = await cafe.dataSource.query<{ n: number }[]>(`SELECT count(*)::int AS n FROM ${table}`);
  return row!.n;
};
const couponOf = (memberId: number) => cafe.dataSource.query('SELECT 1 FROM welcome_coupon WHERE member_id = $1', [memberId]);

test('a new member gets a coupon', async () => {
  const id = await cafe.app.get(Members).join('lan@example.com');
  await expect.poll(() => couponOf(id), { timeout: 5_000 }).toHaveLength(1);
});

test('a second delivery gives no second coupon', async () => {
  const [member] = await cafe.dataSource.query<{ id: number }[]>(
    `INSERT INTO member (email) VALUES ('hoa@example.com') RETURNING id`,
  );
  // The relay deletes a message it has sent. The same id once more is what a repeated delivery looks like.
  const deliver = async () => {
    await cafe.dataSource.transaction(async (manager) => {
      const outbox = cafe.app.get<Outbox<EntityManager>>(Outbox);
      await outbox.add(manager, { id: 'message-1', topic: MEMBER_JOINED, payload: { memberId: member!.id } });
    });
    await expect.poll(() => count('nest_outbox.messages'), { timeout: 5_000 }).toBe(0);
  };
  await deliver();
  await expect(couponOf(member!.id)).resolves.toHaveLength(1);
  await cafe.dataSource.query('DELETE FROM welcome_coupon WHERE member_id = $1', [member!.id]);
  await deliver();
  await expect(couponOf(member!.id)).resolves.toEqual([]);
});

test('a sign-up that fails leaves neither a member nor a message', async () => {
  // Nothing is sent from here on, so a message would stay where it can be seen.
  await cafe.app.get(OutboxRelay).stop();
  const members = await count('member');
  await expect(cafe.app.get(Members).join('lan@example.com')).rejects.toThrow('uq_member_email');
  const add = vi.spyOn(cafe.app.get<Outbox<EntityManager>>(Outbox), 'add').mockRejectedValueOnce(new Error('broken'));
  await expect(cafe.app.get(Members).join('minh@example.com')).rejects.toThrow('broken');
  add.mockRestore();
  await expect(count('member')).resolves.toBe(members);
  await expect(count('nest_outbox.messages')).resolves.toBe(0);
});
