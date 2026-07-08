"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";

export async function createEvent(orgId: string, formData: FormData) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can create events.");
  }

  const title = (formData.get("title") as string | null)?.trim();
  const location = (formData.get("location") as string | null)?.trim() || null;
  const description = (formData.get("description") as string | null)?.trim() || null;
  const startsAt = formData.get("startsAt") as string | null;
  const capacityRaw = formData.get("capacity") as string | null;

  if (!title || !startsAt) {
    throw new Error("Title and start date/time are required.");
  }

  const event = await prisma.event.create({
    data: {
      title,
      location,
      description,
      startsAt: new Date(startsAt),
      capacity: capacityRaw ? Number(capacityRaw) : null,
      organizationId: orgId,
    },
  });

  redirect(`/dashboard/${orgId}/events/${event.id}`);
}

export async function setRsvp(orgId: string, eventId: string, status: "GOING" | "MAYBE" | "NOT_GOING") {
  const membership = await getMembership(orgId);
  if (!membership) throw new Error("You're not a member of this organization.");

  await prisma.rsvp.upsert({
    where: { membershipId_eventId: { membershipId: membership.id, eventId } },
    update: { status },
    create: { membershipId: membership.id, eventId, status },
  });

  revalidatePath(`/dashboard/${orgId}/events/${eventId}`);
}

export async function checkInAttendance(orgId: string, eventId: string, membershipId: string) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can check in attendance.");
  }

  await prisma.attendance.upsert({
    where: { membershipId_eventId: { membershipId, eventId } },
    update: { checkedIn: true },
    create: { membershipId, eventId, checkedIn: true },
  });

  revalidatePath(`/dashboard/${orgId}/events/${eventId}`);
}
