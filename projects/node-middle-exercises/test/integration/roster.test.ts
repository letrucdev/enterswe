import { afterAll, beforeAll, expect, test } from 'vitest';
import { RosterService } from '../../src/roster/roster.service.ts';
import { type Cafe, startCafe } from '../support/cafe.ts';

let cafe: Cafe;
beforeAll(async () => {
  cafe = await startCafe({ providers: [RosterService] });
});
afterAll(() => cafe?.app.close());

test('of two people who leave at the same moment, one stays. Twenty days in a row', async () => {
  const roster = cafe.app.get(RosterService);
  for (let day = 1; day <= 20; day++) {
    const date = `2027-01-${String(day).padStart(2, '0')}`;
    await cafe.dataSource.query('INSERT INTO shift_member (day, barista) VALUES ($1, $2), ($1, $3)', [date, 'Lan', 'Minh']);
    const results = await Promise.allSettled([roster.leave(date, 'Lan'), roster.leave(date, 'Minh')]);
    expect(results.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
    const refused = results.find((result) => result.status === 'rejected');
    expect(refused?.reason).toMatchObject({ message: 'At least one person must stay on the shift' });
  }
});
