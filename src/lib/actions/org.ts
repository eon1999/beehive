"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function createOrganization(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  // Ensure the user still exists in the database (handles case where DB was
  // reset but session cookie persisted)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    // User doesn't exist - sign them out and redirect to sign in
    const { signOut } = await import("@/auth");
    await signOut({ redirectTo: "/signin" });
    throw new Error("Session invalid, please sign in again");
  }

  const name = (formData.get("name") as string | null)?.trim();
  if (!name) throw new Error("Organization name is required.");

  const org = await prisma.organization.create({
    data: {
      name,
      memberships: {
        create: { userId: session.user.id, role: "PRESIDENT" },
      },
    },
  });

  redirect(`/dashboard/${org.id}`);
}

export async function joinOrganization(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const inviteCode = (formData.get("inviteCode") as string | null)?.trim();
  if (!inviteCode) throw new Error("Invite code is required.");

  const org = await prisma.organization.findUnique({ where: { inviteCode } });
  if (!org) throw new Error("That invite code doesn't match any organization.");

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: session.user.id, organizationId: org.id } },
    update: {},
    create: { userId: session.user.id, organizationId: org.id, role: "MEMBER" },
  });

  redirect(`/dashboard/${org.id}`);
}

// Loads the current user's membership + role for a given org, or null if
// they're not a member. Every dashboard page uses this as its auth check.
export async function getMembership(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  return prisma.membership.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } },
    include: { organization: true, user: true },
  });
}
