import { z } from 'zod';

export const LoginRequest = z.object({
  email: z.string('Email là bắt buộc').min(1, 'Email là bắt buộc').toLowerCase(),
  password: z.string('Mật khẩu là bắt buộc').min(1, 'Mật khẩu là bắt buộc'),
});

export type LoginRequest = z.infer<typeof LoginRequest>;

export const RefreshRequest = z.object({
  refreshToken: z.string('Refresh token là bắt buộc').min(1, 'Refresh token là bắt buộc'),
});

export type RefreshRequest = z.infer<typeof RefreshRequest>;
