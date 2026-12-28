import type { Role } from '../account/role.ts';

/** Who is calling, as the services see it. They do not know that a JWT exists. */
export interface Caller {
  id: number;
  role: Role;
}
