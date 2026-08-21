import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { setRsvp, checkInAttendance } from "@/lib/actions/events";
import { assignCarpool, removeCarpoolAssignment } from "@/lib/actions/carpool";
import { logHours } from "@/lib/actions/hours";
import Link from "next/link";
import { getCategoryColor, formatDateLabel, formatTime } from "@/lib/utils/helpers";
import { HexAvatar } from "@/components/HexAvatar";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; eventId: string }>;
}) {
  const { orgId, eventId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const eventData = await prisma.event.findFirst({
    where: { id: eventId, organizationId: orgId },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      startsAt: true,
      endsAt: true,
      capacity: true,
      rsvps: { include: { membership: { include: { user: true } } } },
      attendance: true,
      carpools: {
        include: {
          driver: { include: { user: true } },
          rider: { include: { user: true } },
        },
      },
      organization: {
        select: {
          memberships: {
            where: { hasVehicle: true },
            include: { user: true },
            select: {
              id: true,
              user: { select: { name: true } },
              vehicleSeats: true,
            },
          },
        },
      },
    },
  });
  const event = eventData ? { ...eventData, category: null } : null;
  if (!event) notFound();

  const officer = isOfficer(membership.role);
  const myRsvp = event.rsvps.find((r) => r.membershipId === membership.id);

  // Members going to the event who haven't been checked in yet, for officer use.
  const goingMembers = event.rsvps.filter((r) => r.status === "GOING");

  // For carpool assignment: officers who have a car and seats, and members
  // still needing a ride (going, no vehicle, not already assigned).
  const drivers = event.organization?.memberships ?? [];
  const assignedRiderIds = new Set(event.carpools.map((c) => c.riderMembershipId));
  const needsRide = goingMembers
    .map((r) => r.membership)
    .filter((m) => !m.hasVehicle && !assignedRiderIds.has(m.id));

  async function rsvpAction(formData: FormData) {
    "use server";
    const status = formData.get("status") as "GOING" | "MAYBE" | "NOT_GOING";
    await setRsvp(orgId, eventId, status);
  }

  async function checkInAction(formData: FormData) {
    "use server";
    const membershipId = formData.get("membershipId") as string;
    await checkInAttendance(orgId, eventId, membershipId);
  }

  async function logHoursAction(formData: FormData) {
    "use server";
    formData.set("eventId", eventId);
    await logHours(orgId, formData);
  }

  async function assignCarpoolAction(formData: FormData) {
    "use server";
    const driverMembershipId = formData.get("driverMembershipId") as string;
    const riderMembershipId = formData.get("riderMembershipId") as string;
    await assignCarpool(orgId, eventId, driverMembershipId, riderMembershipId);
  }

  async function removeCarpoolAction(formData: FormData) {
    "use server";
    const assignmentId = formData.get("assignmentId") as string;
    await removeCarpoolAssignment(orgId, eventId, assignmentId);
  }

  // Status badge for RSVP button
  const getRsvpButtonState = () => {
    const isFull = event.capacity && event.rsvps.length >= event.capacity;
    const myStatus = myRsvp?.status;

    if (myStatus === "GOING") {
      return {
        label: "You're going",
        color: "text-white",
        bg: "bg-hive-status-success",
        border: "border-hive-status-success",
      };
    }
    if (myStatus === "MAYBE") {
      return {
        label: "Maybe",
        color: "text-hive-accent-deep",
        bg: "bg-hive-bg-chip-active",
        border: "border-hive-bg-chip-border",
      };
    }
    if (myStatus === "NOT_GOING") {
      return {
        label: "Not going",
        color: "text-hive-text-tertiary",
        bg: "bg-hive-border-divider",
        border: "border-hive-border-divider",
      };
    }
    if (isFull) {
      return {
        label: "Join waitlist",
        color: "text-hive-text-primary",
        bg: "bg-hive-accent",
        border: "border-hive-accent",
      };
    }
    return {
      label: "RSVP — I'm going",
      color: "text-hive-text-primary",
      bg: "bg-hive-accent",
      border: "border-hive-accent",
    };
  };

  const rsvpBtn = getRsvpButtonState();

  const categoryColor = getCategoryColor(event.category);

  return (
    <div className="float-in max-w-2xl space-y-6">
      {/* Back link */}
      <Link
        href={`/dashboard/${orgId}/events`}
        className="inline-flex items-center gap-1 text-nav-link font-bold text-hive-text-secondary hover:text-hive-accent-deep transition-colors"
      >
        ← Back to events
      </Link>

      {/* Event Card */}
      <article className="card-lg overflow-hidden">
        {/* Category top bar */}
        <div
          className="h-[10px] w-full"
          style={{ backgroundColor: categoryColor }}
        />

        <div className="p-7 lg:p-8">
          {/* Category Label */}
          <span
            className="inline-block text-body-xs font-extrabold uppercase tracking-wider mb-1.5"
            style={{ color: categoryColor }}
          >
            {event.category || "Event"}
          </span>

          {/* Title */}
          <h1 className="text-page-title mb-2.5">{event.title}</h1>

          {/* Meta Row */}
          <div className="flex flex-wrap gap-6 text-body-sm text-hive-text-secondary mb-4.5">
            <span>🗓 {formatDateLabel(event.startsAt)} · {formatTime(event.startsAt)}</span>
            {event.location && <span>{event.location}</span>}
            <span>
              {event.rsvps.length} / {event.capacity || "∞"} going
            </span>
          </div>

          {/* Description */}
          {event.description && (
            <p className="text-body-base text-[#3A2E1F] leading-relaxed max-w-[640px] mb-5.5">
              {event.description}
            </p>
          )}

          {/* Member RSVP Section */}
          {!officer && (
            <div className="flex items-center gap-2.5 mb-5">
              <form action={rsvpAction} className="flex gap-2.5">
                <input type="hidden" name="status" value="GOING" />
                <button
                  type="submit"
                  className="btn-primary text-[14px] px-5 py-2.5 rounded-[11px]"
                >
                  {rsvpBtn.label}
                </button>
              </form>

              {/* Need a ride chip - shown when going (TODO: implement needRide field in RSVP model) */}
              {myRsvp?.status === "GOING" && (
                <button
                  type="button"
                  className="btn-secondary text-[13.5px] px-4.5 py-2.5 rounded-[11px]"
                  disabled
                  title="Feature coming soon"
                >
                  I need a ride
                </button>
              )}
            </div>
          )}

          {/* Officer Sections */}
          {officer && (
            <>
              {/* Attendance Check-in */}
              <section className="card p-5 mb-5">
                <h2 className="text-card-title mb-3">Attendance check-in</h2>

                {goingMembers.length === 0 ? (
                  <p className="text-hive-text-tertiary text-sm">
                    No one has RSVP'd going yet.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {goingMembers.map((r) => {
                      const checkedIn = event.attendance.some(
                        (a) => a.membershipId === r.membershipId && a.checkedIn
                      );
                      return (
                        <li
                          key={r.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2.5">
                            <HexAvatar name={r.membership.user.name || "?"} size="sm" />
                            <span>{r.membership.user.name}</span>
                          </div>
                          {checkedIn ? (
                            <span className="text-hive-status-success font-bold">
                              Checked in
                            </span>
                          ) : (
                            <form action={checkInAction}>
                              <input
                                type="hidden"
                                name="membershipId"
                                value={r.membershipId}
                              />
                              <button
                                type="submit"
                                className="text-sm underline text-hive-accent-deep hover:text-hive-accent"
                              >
                                Check in
                              </button>
                            </form>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Carpool Assignments */}
              <section className="card p-5 mb-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-card-title">Carpool assignments</h2>
                  {needsRide.length > 0 && drivers.length > 0 && (
                    <button
                      type="button"
                      className="btn-secondary text-sm px-3.5 py-2 rounded-[9px]"
                    >
                      Assign carpools
                    </button>
                  )}
                </div>

                {/* Current Assignments */}
                <ul className="space-y-1.5 mb-3">
                  {event.carpools.length === 0 ? (
                    <p className="text-hive-text-tertiary text-sm">
                      No carpool assignments yet.
                    </p>
                  ) : (
                    event.carpools.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between text-sm bg-hive-bg-attendee-row rounded-[11px] px-3 py-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <HexAvatar name={c.rider.user.name || "?"} size="sm" />
                          <span>{c.rider.user.name} rides with {c.driver.user.name}</span>
                        </div>
                        <form action={removeCarpoolAction}>
                          <input type="hidden" name="assignmentId" value={c.id} />
                          <button
                            type="submit"
                            className="text-xs text-hive-status-danger underline hover:text-hive-status-danger/80"
                          >
                            Remove
                          </button>
                        </form>
                      </li>
                    ))
                  )}
                </ul>

                {/* Assign Carpool Form */}
                {needsRide.length > 0 && drivers.length > 0 && (
                  <form action={assignCarpoolAction} className="flex flex-wrap items-center gap-2">
                    <select
                      name="riderMembershipId"
                      required
                      className="select flex-1 min-w-[150px] text-sm"
                    >
                      {needsRide.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.user.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-sm text-hive-text-tertiary">rides with</span>
                    <select
                      name="driverMembershipId"
                      required
                      className="select flex-1 min-w-[150px] text-sm"
                    >
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.user.name} ({d.vehicleSeats ?? "?"} seats)
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="btn-primary text-sm px-3 py-2 rounded-[10px]"
                    >
                      Assign
                    </button>
                  </form>
                )}

                {needsRide.length === 0 && drivers.length > 0 && (
                  <p className="text-hive-text-tertiary text-sm">
                    Everyone going has a ride.
                  </p>
                )}
                {drivers.length === 0 && needsRide.length > 0 && (
                  <p className="text-hive-text-tertiary text-sm">
                    No members have indicated they have a vehicle yet.
                  </p>
                )}
              </section>

              {/* Log Hours for This Event */}
              <section className="card p-5">
                <h2 className="text-card-title mb-3">Log hours for this event</h2>
                <form action={logHoursAction} className="flex flex-wrap gap-2">
                  <input
                    name="hours"
                    type="number"
                    step="0.25"
                    min="0.25"
                    placeholder="Hours"
                    required
                    className="input w-20"
                  />
                  <input
                    name="note"
                    placeholder="Note (optional)"
                    className="input flex-1 min-w-[200px]"
                  />
                  <button type="submit" className="btn-primary text-sm px-3 py-2 rounded-[10px]">
                    Submit
                  </button>
                </form>
                <p className="text-body-xs text-hive-text-tertiary mt-2">
                  Submitted hours go to an officer for approval before they count
                  toward your total.
                </p>
              </section>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
