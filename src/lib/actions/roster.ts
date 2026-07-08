"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { canManageRoles } from "@/lib/permissions";
import type { MemberRole } from "@prisma/client";

export async function updateMemberRole(orgId: string, membershipId: string, role: MemberRole) {
  const membership = await getMembership(orgId);
  if (!membership || !canManageRoles(membership.role)) {
    throw new Error("Only the President or Vice President can change member roles.");
  }

  await prisma.membership.update({ where: { id: membershipId }, data: { role } });
  revalidatePath(`/dashboard/${orgId}/roster`);
}

export async function updateMemberNotes(orgId: string, membershipId: string, notes: string) {
  const membership = await getMembership(orgId);
  if (!membership || !canManageRoles(membership.role)) {
    throw new Error("Only the President or Vice President can edit officer notes.");
  }

  await prisma.membership.update({ where: { id: membershipId }, data: { notes } });
  revalidatePath(`/dashboard/${orgId}/roster`);
}
