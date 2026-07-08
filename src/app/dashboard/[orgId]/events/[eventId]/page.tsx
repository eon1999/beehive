import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { setRsvp, checkInAttendance } from "@/lib/actions/events";
import { assignCarpool, removeCarpoolAssignment } from "@/lib/actions/carpool";
import { logHours } from "@/lib/actions/hours";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ orgId: string; eventId: string }>;
}) {
  const { orgId, eventId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId: orgId },
    include: {
      rsvps: { include: { membership: { include: { user: true } } } },
      attendance: true,
      carpools: {
        include: {
          driver: { include: { user: true } },
          rider: { include: { user: true } },
        },
      },
    },
  });
  if (!event) notFound();

  const officer = isOfficer(membership.role);
  const myRsvp = event.rsvps.find((r) => r.membershipId === membership.id);

  // Members going to the event who haven't been checked in yet, for officer use.
  const goingMembers = event.rsvps.filter((r) => r.status === "GOING");

  // For carpool assignment: officers who have a car and seats, and members
  // still needing a ride (going, no vehicle, not already assigned).
  const drivers = await prisma.membership.findMany({
    where: { organizationId: orgId, hasVehicle: true },
    include: { user: true },
  });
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

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold">{event.title}</h1>
      <p className="mt-1 text-sm text-neutral-500">
        {event.startsAt.toLocaleString()} {event.location ? `· ${event.location}` : ""}
      </p>
      {event.description && <p className="mt-3">{event.description}</p>}

      {/* RSVP */}
      <section className="mt-6 rounded border border-neutral-200 p-4">
        <h2 className="mb-2 font-medium">Your RSVP</h2>
        <form action={rsvpAction} className="flex gap-2">
          {(["GOING", "MAYBE", "NOT_GOING"] as const).map((status) => (
            <button
              key={status}
              name="status"
              value={status}
              className={`rounded px-3 py-1.5 text-sm ${
                myRsvp?.status === status
                  ? "bg-neutral-900 text-white"
                  : "border border-neutral-300"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </form>
      </section>

      {/* Log hours for this event */}
      <section className="mt-4 rounded border border-neutral-200 p-4">
        <h2 className="mb-2 font-medium">Log hours for this event</h2>
        <form action={logHoursAction} className="flex flex-wrap gap-2">
          <input
            name="hours"
            type="number"
            step="0.25"
            min="0.25"
            placeholder="Hours"
            required
            className="w-28 rounded border border-neutral-300 px-3 py-2"
          />
          <input
            name="note"
            placeholder="Note (optional)"
            className="flex-1 rounded border border-neutral-300 px-3 py-2"
          />
          <button className="rounded bg-neutral-900 px-3 py-2 text-sm text-white hover:bg-neutral-700">
            Submit
          </button>
        </form>
        <p className="mt-2 text-xs text-neutral-400">
          Submitted hours go to an officer for approval before they count toward your total.
        </p>
      </section>

      {officer && (
        <>
          {/* Attendance check-in */}
          <section className="mt-4 rounded border border-neutral-200 p-4">
            <h2 className="mb-2 font-medium">Attendance check-in</h2>
            {goingMembers.length === 0 && (
              <p className="text-sm text-neutral-400">No one has RSVP&apos;d going yet.</p>
            )}
            <ul className="flex flex-col gap-1">
              {goingMembers.map((r) => {
                const checkedIn = event.attendance.some(
                  (a) => a.membershipId === r.membershipId && a.checkedIn
                );
                return (
                  <li key={r.id} className="flex items-center justify-between text-sm">
                    <span>{r.membership.user.name}</span>
                    {checkedIn ? (
                      <span className="text-green-600">Checked in</span>
                    ) : (
                      <form action={checkInAction}>
                        <input type="hidden" name="membershipId" value={r.membershipId} />
                        <button className="text-sm underline">Check in</button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Carpool assignment */}
          <section className="mt-4 rounded border border-neutral-200 p-4">
            <h2 className="mb-2 font-medium">Carpool assignments</h2>

            <ul className="mb-3 flex flex-col gap-1">
              {event.carpools.map((c) => (
                <li key={c.id} className="flex items-center justify-between text-sm">
                  <span>
                    {c.rider.user.name} rides with {c.driver.user.name}
                  </span>
                  <form action={removeCarpoolAction}>
                    <input type="hidden" name="assignmentId" value={c.id} />
                    <button className="text-xs text-red-600 underline">Remove</button>
                  </form>
                </li>
              ))}
            </ul>

            {needsRide.length === 0 ? (
              <p className="text-sm text-neutral-400">Everyone going has a ride.</p>
            ) : drivers.length === 0 ? (
              <p className="text-sm text-neutral-400">
                No members have indicated they have a vehicle yet.
              </p>
            ) : (
              <form action={assignCarpoolAction} className="flex flex-wrap items-center gap-2">
                <select name="riderMembershipId" required className="rounded border border-neutral-300 px-2 py-1.5 text-sm">
                  {needsRide.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.user.name}
                    </option>
                  ))}
                </select>
                <span className="text-sm text-neutral-400">rides with</span>
                <select name="driverMembershipId" required className="rounded border border-neutral-300 px-2 py-1.5 text-sm">
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.user.name} ({d.vehicleSeats ?? "?"} seats)
                    </option>
                  ))}
                </select>
                <button className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700">
                  Assign
                </button>
              </form>
            )}
          </section>
        </>
      )}
    </div>
  );
}
