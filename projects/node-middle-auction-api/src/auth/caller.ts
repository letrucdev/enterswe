export const ROLES = ['ADMIN'] as const;

export type Role = (typeof ROLES)[number];

/** Who is calling, as the services see it. They do not know that a JWT exists. */
export interface Caller {
  /** The `sub` of the identity provider. Everything a person owns carries it. */
  id: string;
  roles: Role[];
}
