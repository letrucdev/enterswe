import { z } from 'zod';
import { MEMBER_STATUSES, type Member, type MemberStatus } from '../domain/member.ts';
import { requiredText } from './fields.ts';

export const MemberRequest = z.object({
  fullName: requiredText('Họ tên', 120),
  email: z
    .email({ error: ({ input }) => (input ? 'Email không đúng định dạng' : 'Email là bắt buộc') })
    .max(254, 'Email tối đa 254 ký tự'),
});
export type MemberRequest = z.infer<typeof MemberRequest>;

export const MemberStatusRequest = z.object({
  status: z.enum(MEMBER_STATUSES, 'Trạng thái phải là ACTIVE hoặc LOCKED'),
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
