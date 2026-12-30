export interface Visit {
  memberId: number;
  amount: number;
}

export interface Statement {
  memberId: number;
  visits: number;
  points: number;
}

const POINT_VALUE = 10_000;

/** Runs in a worker: adds up the points of one member. A visit gives one point for each full 10,000 VND. */
export default function statement({ memberId, visits }: { memberId: number; visits: Visit[] }): Statement {
  const own = visits.filter((visit) => visit.memberId === memberId);
  if (own.some(({ amount }) => amount < 0)) throw new Error('Amount must not be negative');
  const points = own.reduce((sum, { amount }) => sum + Math.floor(amount / POINT_VALUE), 0);
  return { memberId, visits: own.length, points };
}
