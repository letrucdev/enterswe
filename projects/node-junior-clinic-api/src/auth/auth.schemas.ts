import { z } from 'zod';

export const LoginRequest = z.object({
  email: z.string('Email is required').min(1, 'Email is required').toLowerCase(),
  password: z.string('Password is required').min(1, 'Password is required'),
});

export type LoginRequest = z.infer<typeof LoginRequest>;

export const RefreshRequest = z.object({
  refreshToken: z.string('Refresh token is required').min(1, 'Refresh token is required'),
});

export type RefreshRequest = z.infer<typeof RefreshRequest>;
