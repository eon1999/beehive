"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";

export async function setVehicleInfo(orgId: string, formData: FormData) {
  const membership = await getMembership(orgId);
  if (!membership) throw new Error("You're not a member of this organization.");

  const hasVehicle = formData.get("hasVehicle") === "on";
  const seatsRaw = formData.get("vehicleSeats") as string | null;

  await prisma.membership.update({
    where: { id: membership.id },
    data: {
      hasVehicle,
      vehicleSeats: hasVehicle && seatsRaw ? Number(seatsRaw) : null,
    },
  });

  revalidatePath(`/dashboard/${orgId}/events`);
}

export async function assignCarpool(
  orgId: string,
  eventId: string,
  driverMembershipId: string,
  riderMembershipId: string
) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can assign carpools.");
  }

  await prisma.carpoolAssignment.upsert({
    where: { eventId_riderMembershipId: { eventId, riderMembershipId } },
    update: { driverMembershipId },
    create: { eventId, driverMembershipId, riderMembershipId },
  });

  revalidatePath(`/dashboard/${orgId}/events/${eventId}`);
}

export async function removeCarpoolAssignment(orgId: string, eventId: string, assignmentId: string) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can modify carpool assignments.");
  }

  await prisma.carpoolAssignment.delete({ where: { id: assignmentId } });
  revalidatePath(`/dashboard/${orgId}/events/${eventId}`);
}
