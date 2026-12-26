export const ROLES = {
  ADMIN: "Admin",
  TEAM_LEADER: "Team Leader",
  SENIOR_MEMBER: "Senior Member",
  MEMBER: "Member",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_ORDER: Role[] = [
  ROLES.ADMIN,
  ROLES.TEAM_LEADER,
  ROLES.SENIOR_MEMBER,
  ROLES.MEMBER,
];

export const hasAtLeast = (role: string | undefined, minimum: Role) => {
  if (!role) return false;
  const current = ROLE_ORDER.indexOf(role as Role);
  if (current === -1) return false;
  return current <= ROLE_ORDER.indexOf(minimum);
};
