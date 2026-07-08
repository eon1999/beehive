import type { MemberRole } from "@prisma/client";

// Anyone above plain MEMBER is considered an "officer" for the purposes of
// managing events, approving hours, checking in attendance, and organizing
// carpools. Role editing (promoting/demoting other officers) is restricted
// further, to PRESIDENT and VICE_PRESIDENT.

const OFFICER_ROLES: MemberRole[] = [
  "PRESIDENT",
  "VICE_PRESIDENT",
  "SECRETARY",
  "TREASURER",
  "OFFICER",
];

export function isOfficer(role: MemberRole): boolean {
  return OFFICER_ROLES.includes(role);
}

export function canManageRoles(role: MemberRole): boolean {
  return role === "PRESIDENT" || role === "VICE_PRESIDENT";
}

export const ROLE_LABELS: Record<MemberRole, string> = {
  PRESIDENT: "President",
  VICE_PRESIDENT: "Vice President",
  SECRETARY: "Secretary",
  TREASURER: "Treasurer",
  OFFICER: "Officer",
  MEMBER: "Member",
};
