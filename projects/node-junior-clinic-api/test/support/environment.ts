import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import { inject } from 'vitest';

// Runs before a test imports the application, which reads its configuration while it is imported.
process.env.DATABASE_URL = inject('databaseUrl');
process.env.CLINIC_JWT_SECRET = randomBytes(32).toString('base64');
process.env.LOG_LEVEL = 'silent';
