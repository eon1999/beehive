import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { setVehicleInfo } from "@/lib/actions/carpool";

export default async function EventsPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const events = await prisma.event.findMany({
    where: { organizationId: orgId },
    orderBy: { startsAt: "asc" },
    include: { _count: { select: { rsvps: true } } },
  });

  async function vehicleAction(formData: FormData) {
    "use server";
    await setVehicleInfo(orgId, formData);
  }

  const now = Date.now();
  const upcoming = events.filter((e) => e.startsAt.getTime() >= now);
  const past = events.filter((e) => e.startsAt.getTime() < now);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Events</h1>
        {isOfficer(membership.role) && (
          <Link
            href={`/dashboard/${orgId}/events/new`}
            className="rounded bg-neutral-900 px-3 py-2 text-sm text-white hover:bg-neutral-700"
          >
            New event
          </Link>
        )}
      </div>

      <section className="mb-6 rounded border border-neutral-200 p-4">
        <h2 className="mb-2 font-medium">Your ride info</h2>
        <form action={vehicleAction} className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="hasVehicle"
              defaultChecked={membership.hasVehicle}
            />
            I have a car I can drive to events
          </label>
          <input
            name="vehicleSeats"
            type="number"
            min={1}
            placeholder="Seats available"
            defaultValue={membership.vehicleSeats ?? ""}
            className="w-40 rounded border border-neutral-300 px-2 py-1"
          />
          <button className="rounded border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50">
            Save
          </button>
        </form>
      </section>

      <h2 className="mb-2 text-sm font-medium text-neutral-500">Upcoming</h2>
      <ul className="mb-8 flex flex-col gap-2">
        {upcoming.length === 0 && (
          <p className="text-sm text-neutral-400">No upcoming events yet.</p>
        )}
        {upcoming.map((event) => (
          <li key={event.id}>
            <Link
              href={`/dashboard/${orgId}/events/${event.id}`}
              className="flex items-center justify-between rounded border border-neutral-200 px-4 py-3 hover:bg-neutral-50"
            >
              <div>
                <p className="font-medium">{event.title}</p>
                <p className="text-sm text-neutral-500">
                  {event.startsAt.toLocaleString()} {event.location ? `· ${event.location}` : ""}
                </p>
              </div>
              <span className="text-sm text-neutral-500">{event._count.rsvps} RSVPs</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-2 text-sm font-medium text-neutral-500">Past</h2>
      <ul className="flex flex-col gap-2">
        {past.length === 0 && <p className="text-sm text-neutral-400">No past events yet.</p>}
        {past.map((event) => (
          <li key={event.id}>
            <Link
              href={`/dashboard/${orgId}/events/${event.id}`}
              className="flex items-center justify-between rounded border border-neutral-200 px-4 py-3 text-neutral-500 hover:bg-neutral-50"
            >
              <p>{event.title}</p>
              <p className="text-sm">{event.startsAt.toLocaleDateString()}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
