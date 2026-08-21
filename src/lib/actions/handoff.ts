"use server";

import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";

export async function getHandoffData(orgId: string) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can view the handoff summary.");
  }

  const now = new Date();
  const oneYearAgo = new Date(now);
  oneYearAgo.setFullYear(now.getFullYear() - 1);

  // Get past events from the last year
  const pastEvents = await prisma.event.findMany({
    where: {
      organizationId: orgId,
      startsAt: { lt: now, gte: oneYearAgo },
    },
    select: {
      id: true,
      title: true,
      location: true,
      startsAt: true,
      rsvps: { include: { membership: { include: { user: true } } } },
      attendance: { include: { membership: { include: { user: true } } } },
      _count: { select: { rsvps: true, attendance: true } },
    },
    orderBy: { startsAt: "desc" },
  });

  // Get all members with their approved hour totals and carpool history
  const members = await prisma.membership.findMany({
    where: { organizationId: orgId },
    include: {
      user: true,
      hoursLogs: { where: { status: "APPROVED" } },
      carDriven: { where: { event: { startsAt: { lt: now } } } },
      rsvps: {
        where: { status: "GOING", event: { startsAt: { lt: now } } },
      },
      attendance: {
        where: { checkedIn: true, event: { startsAt: { lt: now } } },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  // Calculate stats per member
  const memberStats = members.map((m) => {
    const approvedHours = m.hoursLogs.reduce((sum, log) => sum + log.hours, 0);
    const eventsAttended = m.attendance.filter((a) => a.checkedIn).length;
    const eventsRsvpd = m.rsvps.length;
    const noShowCount = m.rsvps.filter((r) => {
      const attended = m.attendance.some((a) => a.eventId === r.eventId && a.checkedIn);
      return !attended;
    }).length;
    const timesDriven = m.carDriven.length;

    return {
      id: m.id,
      name: m.user.name ?? "Unknown",
      email: m.user.email,
      role: m.role,
      approvedHours,
      eventsAttended,
      eventsRsvpd,
      noShowCount,
      timesDriven,
      hasVehicle: m.hasVehicle,
      vehicleSeats: m.vehicleSeats,
      officerNotes: m.notes ?? "",
    };
  });

  // Find reliable drivers (has vehicle, driven multiple times)
  const reliableDrivers = memberStats
    .filter((m) => m.hasVehicle && m.timesDriven >= 2)
    .sort((a, b) => b.timesDriven - a.timesDriven)
    .slice(0, 10);

  // Find frequent no-shows
  const frequentNoShows = memberStats
    .filter((m) => m.noShowCount >= 2)
    .sort((a, b) => b.noShowCount - a.noShowCount)
    .slice(0, 10);

  // Top volunteers by hours
  const topVolunteers = memberStats
    .sort((a, b) => b.approvedHours - a.approvedHours)
    .slice(0, 10);

  // Event summary
  const eventSummary = pastEvents.map((e) => ({
    id: e.id,
    title: e.title,
    date: e.startsAt.toISOString().split("T")[0],
    location: e.location,
    rsvpCount: e._count.rsvps,
    attendedCount: e._count.attendance,
    noShowCount: e.rsvps.filter((r) => r.status === "GOING").length - e._count.attendance,
  }));

  // Get handoff checklist items
  const checklistItems = await prisma.handoffChecklistItem.findMany({
    where: { organizationId: orgId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, label: true, done: true, sortOrder: true },
  });

  // Get successor assignments
  const successorAssignments = await prisma.successorAssignment.findMany({
    where: { organizationId: orgId },
    select: { roleKey: true, successorId: true },
  });

  return {
    orgName: membership.organization.name,
    generatedAt: now.toISOString(),
    period: {
      from: oneYearAgo.toISOString().split("T")[0],
      to: now.toISOString().split("T")[0],
    },
    memberStats,
    reliableDrivers,
    frequentNoShows,
    topVolunteers,
    eventSummary,
    totalMembers: members.length,
    totalEvents: pastEvents.length,
    totalApprovedHours: memberStats.reduce((sum, m) => sum + m.approvedHours, 0),
    checklistItems,
    successorAssignments,
  };
}

export async function upsertChecklistItem(
  orgId: string,
  itemId: string | null,
  label: string,
  done?: boolean,
  sortOrder?: number
) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can manage the handoff checklist.");
  }

  if (itemId) {
    return prisma.handoffChecklistItem.update({
      where: { id: itemId },
      data: {
        ...(label !== undefined && { label }),
        ...(done !== undefined && { done }),
        ...(sortOrder !== undefined && { sortOrder }),
      },
    });
  }

  // Create new item - get max sortOrder + 1
  const maxOrder = await prisma.handoffChecklistItem.aggregate({
    where: { organizationId: orgId },
    _max: { sortOrder: true },
  });
  const newSortOrder = (maxOrder._max.sortOrder ?? -1) + 1;

  return prisma.handoffChecklistItem.create({
    data: {
      label,
      done: done ?? false,
      sortOrder: sortOrder ?? newSortOrder,
      organizationId: orgId,
    },
  });
}

export async function deleteChecklistItem(orgId: string, itemId: string) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can manage the handoff checklist.");
  }

  return prisma.handoffChecklistItem.delete({
    where: { id: itemId },
  });
}

export async function reorderChecklistItems(orgId: string, itemIds: string[]) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can manage the handoff checklist.");
  }

  const updates = itemIds.map((id, index) =>
    prisma.handoffChecklistItem.update({
      where: { id },
      data: { sortOrder: index },
    })
  );
  return prisma.$transaction(updates);
}

export async function upsertSuccessorAssignment(
  orgId: string,
  roleKey: string,
  successorId: string | null
) {
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    throw new Error("Only officers can assign successors.");
  }

  if (successorId) {
    return prisma.successorAssignment.upsert({
      where: { organizationId_roleKey: { organizationId: orgId, roleKey } },
      update: { successorId },
      create: { organizationId: orgId, roleKey, successorId },
    });
  } else {
    // If successorId is null, delete the assignment
    return prisma.successorAssignment.delete({
      where: { organizationId_roleKey: { organizationId: orgId, roleKey } },
    });
  }
}

export type HandoffData = Awaited<ReturnType<typeof getHandoffData>>;