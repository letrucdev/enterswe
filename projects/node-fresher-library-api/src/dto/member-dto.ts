import { z } from 'zod';
import { MEMBER_STATUSES, type Member, type MemberStatus } from '../domain/member.ts';
import { requiredText } from './fields.ts';

export const MemberRequest = z.object({
  fullName: requiredText('Full name', 120),
  email: z
    .email({ error: ({ input }) => (input ? 'Email is not valid' : 'Email is required') })
    .max(254, 'Email can have at most 254 characters'),
});
export type MemberRequest = z.infer<typeof MemberRequest>;

export const MemberStatusRequest = z.object({
  status: z.enum(MEMBER_STATUSES, 'Status must be ACTIVE or LOCKED'),
});

export interface MemberResponse {
  id: number;
  fullName: string;
  email: string;
  status: MemberStatus;
}

export function toMemberResponse({ id, fullName, email, status }: Member): MemberResponse {
  return { id, fullName, email, status };
}
