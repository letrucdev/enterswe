export const ROLES = ['PATIENT', 'DOCTOR', 'RECEPTIONIST'] as const;

export type Role = (typeof ROLES)[number];
