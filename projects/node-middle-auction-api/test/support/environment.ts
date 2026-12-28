import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import { Client } from 'pg';
import { inject } from 'vitest';
import { identity } from './identity-provider.ts';

// Runs before a test imports the application, which reads its configuration while it is imported.
process.env.DATABASE_URL = inject('databaseUrl');
process.env.REDIS_URL = inject('redis').address;
process.env.KAFKA_BROKERS = inject('kafka').address;
process.env.OIDC_ISSUER = identity.issuer;
process.env.AUCTION_WEBHOOK_SECRET = randomBytes(32).toString('hex');
process.env.AUCTION_FAKE_PAYMENTS = 'true';
process.env.LOG_LEVEL = 'silent';

// The files share one database, and each moves its clock. Work left behind by another file would become due here and
// fill the sweep. The rows stay: a message still in Kafka may need its auction.
const database = new Client(inject('databaseUrl'));
await database.connect();
const { rows } = await database.query<{ migrated: boolean }>("SELECT to_regclass('auction') IS NOT NULL AS migrated");
if (rows[0]?.migrated) {
  await database.query(`
    UPDATE auction SET status = 'CANCELLED', closed_at = now() WHERE status = 'PUBLISHED';
    UPDATE offer SET status = 'EXPIRED' WHERE status = 'PENDING';
    UPDATE refund SET status = 'SUCCEEDED' WHERE status <> 'SUCCEEDED';
  `);
}
await database.end();
