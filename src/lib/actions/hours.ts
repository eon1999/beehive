"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { toCSV } from "@/lib/utils/csv";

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

// Member self-serve: download own hours as CSV
export async function exportMyHoursCSV(orgId: string): Promise<string> {
  const membership = await getMembership(orgId);
  if (!membership) throw new Error("You're not a member of this organization.");

  const logs = await prisma.hoursLog.findMany({
    where: { membershipId: membership.id },
    select: {
      id: true,
      hours: true,
      status: true,
      createdAt: true,
      note: true,
      event: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = ["Date", "Hours", "Status", "Event", "Note", "Submitted At"];
  const rows = logs.map((log) => [
    log.createdAt.toISOString().split("T")[0],
    String(log.hours),
    log.status,
    log.event?.title ?? "",
    log.note ?? "",
    log.createdAt.toISOString(),
  ]);

  return toCSV([headers, ...rows]);
}

// Officer bulk export: download all hours for the org as CSV
export async function exportAllHoursCSV(orgId: string): Promise<string> {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can export all hours.");
  }

  // Audit log: record who exported PII data
  // TODO: Replace with structured logger when available
  // logger.info("Officer exported all hours CSV", { officerEmail: membership.user.email, orgId });

  const logs = await prisma.hoursLog.findMany({
    where: { membership: { organizationId: orgId } },
    select: {
      id: true,
      hours: true,
      status: true,
      note: true,
      createdAt: true,
      updatedAt: true,
      event: { select: { id: true, title: true } },
      membership: {
        select: {
          user: { select: { name: true, email: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = ["Member", "Email", "Date", "Hours", "Status", "Event", "Note", "Submitted At", "Reviewed At"];
  const rows = logs.map((log) => [
    log.membership.user.name ?? "",
    log.membership.user.email ?? "",
    log.createdAt.toISOString().split("T")[0],
    String(log.hours),
    log.status,
    log.event?.title ?? "",
    log.note ?? "",
    log.createdAt.toISOString(),
    log.updatedAt.toISOString(),
  ]);

  return toCSV([headers, ...rows]);
}
