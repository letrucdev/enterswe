import { AuthenticationStorage, type RefreshTokenStore } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { afterAll, beforeAll, test } from 'vitest';
import { type Clinic, startClinic } from '../support/clinic.ts';

let clinic: Clinic;

beforeAll(async () => {
  clinic = await startClinic();
  await clinic.clear();
});

afterAll(() => clinic.stop());

/** The contract invents its own user ids. Here a session belongs to a real account, so each id gets one. */
function withAccounts(store: RefreshTokenStore): RefreshTokenStore {
  const accountIds = new Map<string, Promise<string>>();
  const createAccount = async (user: string) => {
    const [account] = await clinic.dataSource.query<{ id: number }[]>(
      `INSERT INTO account (email, password_hash, full_name) VALUES (lower($1), 'x', 'x') RETURNING id`,
      [user],
    );
    return String(account?.id);
  };
  const accountFor = (user: string) => {
    const account = accountIds.get(user) ?? createAccount(user);
    accountIds.set(user, account);
    return account;
  };
  const userFor = async (accountId: string) => {
    for (const [user, id] of accountIds) {
      if ((await id) === accountId) return user;
    }
    throw new Error(`No user for account ${accountId}`);
  };
  return {
    async getRefreshToken(id) {
      const record = await store.getRefreshToken(id);
      return record && { ...record, userId: await userFor(record.userId) };
    },
    async saveRefreshToken(record) {
      await store.saveRefreshToken({ ...record, userId: await accountFor(record.userId) });
    },
    async revokeUserRefreshTokens(user) {
      await store.revokeUserRefreshTokens(await accountFor(user));
    },
    markRefreshTokenUsed: (id, at) => store.markRefreshTokenUsed(id, at),
    revokeRefreshTokenFamily: (id) => store.revokeRefreshTokenFamily(id),
    isRefreshTokenFamilyRevoked: (id) => store.isRefreshTokenFamilyRevoked(id),
  };
}

const contract = authenticationStoreContract(
  () => ({ refreshTokens: withAccounts(clinic.app.get(AuthenticationStorage).refreshTokens) }),
  { contracts: ['refreshTokens'], concurrent: true },
);

test.each(contract)('$name', (check) => check.run());
