import { z } from 'zod';
import { textField } from '../common/fields.ts';
import { Account } from './account.entity.ts';

const PASSWORD_MIN_CHARACTERS = 8;
/** BR-02. A letter with accents can take three bytes, so characters cannot be counted. */
const PASSWORD_MAX_BYTES = 72;

/** BR-01: stored in lower case, so the unique constraint ignores the case. */
export const emailField = z
  .string('Email is required')
  .max(Account.EMAIL_MAX, 'Email is too long')
  .pipe(z.email('Email is not valid').toLowerCase());

const PASSWORD_RULE =
  `Password needs at least ${PASSWORD_MIN_CHARACTERS} characters and at most ${PASSWORD_MAX_BYTES} bytes`;

export const passwordField = z
  .string(PASSWORD_RULE)
  .min(PASSWORD_MIN_CHARACTERS, PASSWORD_RULE)
  .refine((password) => Buffer.byteLength(password) <= PASSWORD_MAX_BYTES, PASSWORD_RULE);

/** No role field: whoever registers is a patient (BR-03). */
export const RegisterRequest = z.object({
  email: emailField,
  password: passwordField,
  fullName: textField('Full name is required', Account.FULL_NAME_MAX, 'Full name is too long'),
});

export type RegisterRequest = z.infer<typeof RegisterRequest>;

export const StaffRequest = RegisterRequest.extend({
  role: z.enum(['DOCTOR', 'RECEPTIONIST'], 'Role must be DOCTOR or RECEPTIONIST'),
});

export type StaffRequest = z.infer<typeof StaffRequest>;
