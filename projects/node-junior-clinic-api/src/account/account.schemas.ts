import { z } from 'zod';
import { textField } from '../common/fields.ts';
import { Account } from './account.entity.ts';

const PASSWORD_MIN_CHARACTERS = 8;
/** BR-02. A Vietnamese letter takes up to three bytes, so characters cannot be counted. */
const PASSWORD_MAX_BYTES = 72;

/** BR-01: stored in lower case, so the unique constraint ignores the case. */
export const emailField = z
  .string('Email là bắt buộc')
  .max(Account.EMAIL_MAX, 'Email quá dài')
  .pipe(z.email('Email không đúng định dạng').toLowerCase());

const PASSWORD_RULE = `Mật khẩu cần ít nhất ${PASSWORD_MIN_CHARACTERS} ký tự và tối đa ${PASSWORD_MAX_BYTES} byte`;

export const passwordField = z
  .string(PASSWORD_RULE)
  .min(PASSWORD_MIN_CHARACTERS, PASSWORD_RULE)
  .refine((password) => Buffer.byteLength(password) <= PASSWORD_MAX_BYTES, PASSWORD_RULE);

/** No role field: whoever registers is a patient (BR-03). */
export const RegisterRequest = z.object({
  email: emailField,
  password: passwordField,
  fullName: textField('Họ tên là bắt buộc', Account.FULL_NAME_MAX, 'Họ tên quá dài'),
});

export type RegisterRequest = z.infer<typeof RegisterRequest>;

export const StaffRequest = RegisterRequest.extend({
  role: z.enum(['DOCTOR', 'RECEPTIONIST'], 'Vai trò là DOCTOR hoặc RECEPTIONIST'),
});

export type StaffRequest = z.infer<typeof StaffRequest>;
