"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";

export async function logHours(orgId: string, formData: FormData) {
  const membership = await getMembership(orgId);
  if (!membership) throw new Error("You're not a member of this organization.");

  const hoursRaw = formData.get("hours") as string | null;
  const note = (formData.get("note") as string | null)?.trim() || null;
  const eventId = (formData.get("eventId") as string | null) || null;

  const hours = Number(hoursRaw);
  if (!hoursRaw || Number.isNaN(hours) || hours <= 0) {
    throw new Error("Enter a valid positive number of hours.");
  }

  await prisma.hoursLog.create({
    data: {
      hours,
      note,
      eventId: eventId || null,
      membershipId: membership.id,
    },
  });

  revalidatePath(`/dashboard/${orgId}/hours`);
}

export async function reviewHours(
  orgId: string,
  hoursLogId: string,
  decision: "APPROVED" | "REJECTED"
) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can approve or reject hours.");
  }

  await prisma.hoursLog.update({
    where: { id: hoursLogId },
    data: { status: decision, reviewedById: membership.id },
  });

  revalidatePath(`/dashboard/${orgId}/hours`);
}
