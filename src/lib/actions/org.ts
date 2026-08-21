"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Simple in-memory rate limiter (use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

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

export async function validateInviteCode(inviteCode: string) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Not authenticated" };

  // Rate limit: max 10 attempts per minute per user
  if (!checkRateLimit(`invite-code:${session.user.id}`, 10, 60000)) {
    return { success: false, error: "Too many attempts. Please wait a minute before trying again." };
  }

  const normalizedCode = inviteCode.trim().toUpperCase();
  const org = await prisma.organization.findUnique({ where: { inviteCode: normalizedCode } });

  if (!org) {
    return { success: false, error: "Invalid invite code. Please check with your club officer." };
  }

  // Check if user is already a member
  const existingMembership = await prisma.membership.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: org.id } },
  });

  if (existingMembership) {
    return { success: false, error: "You are already a member of this club." };
  }

  return {
    success: true,
    org: { id: org.id, name: org.name, inviteCode: org.inviteCode }
  };
}

export async function createMembership(data: {
  inviteCode: string;
  name: string;
  email: string;
  grade: string;
  interests: string[];
  transport: "car" | "ride" | "none";
}) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Not authenticated" };

  const normalizedCode = data.inviteCode.trim().toUpperCase();
  const org = await prisma.organization.findUnique({ where: { inviteCode: normalizedCode } });

  if (!org) {
    return { success: false, error: "Invalid invite code." };
  }

  // Check if user is already a member
  const existingMembership = await prisma.membership.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: org.id } },
  });

  if (existingMembership) {
    return { success: false, error: "You are already a member of this club." };
  }

  // Update user profile with name if not set
  if (!session.user.name || data.name !== session.user.name) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: data.name },
    });
  }

  // Create membership with transport preference
  const hasVehicle = data.transport === "car";
  const membership = await prisma.membership.create({
    data: {
      userId: session.user.id,
      organizationId: org.id,
      role: "MEMBER",
      hasVehicle,
      vehicleSeats: hasVehicle ? 4 : null, // Default 4 seats if driving
    },
    include: { organization: true },
  });

  return {
    success: true,
    orgId: org.id,
    membership: { id: membership.id, role: membership.role, hasVehicle: membership.hasVehicle }
  };
}

export async function getUserMemberships() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.membership.findMany({
    where: { userId: session.user.id },
    include: { organization: true },
    orderBy: { createdAt: "desc" },
  });
}