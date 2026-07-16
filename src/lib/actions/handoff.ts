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
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());

  // Get past events from the last year
  const pastEvents = await prisma.event.findMany({
    where: {
      organizationId: orgId,
      startsAt: { lt: now, gte: oneYearAgo },
    },
    include: {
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
        include: { event: true },
      },
      attendance: {
        where: { checkedIn: true, event: { startsAt: { lt: now } } },
        include: { event: true },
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
  };
}

export type HandoffData = Awaited<ReturnType<typeof getHandoffData>>;