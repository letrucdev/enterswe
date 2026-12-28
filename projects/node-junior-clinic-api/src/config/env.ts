import { z } from 'zod';
import { emailField, passwordField } from '../account/account.schemas.ts';

const MIN_SECRET_LENGTH = 32;

/** An empty variable counts as a missing one. */
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((value) => value || undefined, schema.optional());

export const Env = z
  .object({
    PORT: z.coerce.number().int().min(0).max(65_535).default(8080),
    LOG_LEVEL: z.enum(['silent', 'error', 'warn', 'info', 'debug']).default('info'),
    DATABASE_URL: z.url().default('postgres://clinic:clinic@localhost:5434/clinic'),
    // No default on purpose: without a secret the application must not start.
    CLINIC_JWT_SECRET: z.string().min(MIN_SECRET_LENGTH),
    CLINIC_FIRST_RECEPTIONIST_EMAIL: optional(emailField),
    CLINIC_FIRST_RECEPTIONIST_PASSWORD: optional(passwordField),
    // Without it, reminders only go to the log.
    CLINIC_REMINDER_GATEWAY_URL: optional(z.url()),
  })
  .refine((env) => !env.CLINIC_FIRST_RECEPTIONIST_EMAIL === !env.CLINIC_FIRST_RECEPTIONIST_PASSWORD, {
    path: ['CLINIC_FIRST_RECEPTIONIST_PASSWORD'],
    error: 'Set the email and the password of the first receptionist together',
  });

export type Env = z.infer<typeof Env>;
