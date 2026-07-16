import { notFound } from "next/navigation";
import { getMembership } from "@/lib/actions/org";
import { isOfficer, ROLE_LABELS } from "@/lib/permissions";
import { getHandoffData } from "@/lib/actions/handoff";

export default async function HandoffPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) notFound();

  const data = await getHandoffData(orgId);

  return (
    <div className="max-w-6xl">
      <div className="mb-6">
        <h1 className="mb-1 text-xl font-semibold">Officer Handoff Summary</h1>
        <p className="text-sm text-neutral-500">
          {data.orgName} &middot; Generated {new Date(data.generatedAt).toLocaleDateString()} &middot;
          Period: {data.period.from} to {data.period.to}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded border border-neutral-200 p-4">
          <p className="text-2xl font-semibold">{data.totalMembers}</p>
          <p className="text-sm text-neutral-500">Total Members</p>
        </div>
        <div className="rounded border border-neutral-200 p-4">
          <p className="text-2xl font-semibold">{data.totalEvents}</p>
          <p className="text-sm text-neutral-500">Events (Last Year)</p>
        </div>
        <div className="rounded border border-neutral-200 p-4">
          <p className="text-2xl font-semibold">{data.totalApprovedHours.toFixed(1)}</p>
          <p className="text-sm text-neutral-500">Approved Hours</p>
        </div>
        <div className="rounded border border-neutral-200 p-4">
          <p className="text-2xl font-semibold">{data.reliableDrivers.length}</p>
          <p className="text-sm text-neutral-500">Reliable Drivers</p>
        </div>
      </div>

      {/* Top Volunteers */}
      <section className="mb-8 rounded border border-neutral-200 p-4">
        <h2 className="mb-3 font-medium">Top Volunteers (by Approved Hours)</h2>
        <ul className="flex flex-col gap-2">
          {data.topVolunteers.map((v, i) => (
            <li key={v.id} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="text-neutral-400">#{i + 1}</span>
                <span className="font-medium">{v.name}</span>
                <span className="text-neutral-500">({ROLE_LABELS[v.role]})</span>
              </span>
              <span className="font-medium text-green-600">{v.approvedHours.toFixed(1)} hrs</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Reliable Drivers */}
      <section className="mb-8 rounded border border-neutral-200 p-4">
        <h2 className="mb-3 font-medium">Reliable Drivers (2+ events driven)</h2>
        {data.reliableDrivers.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {data.reliableDrivers.map((d) => (
              <li key={d.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-neutral-500">({d.vehicleSeats ?? "?"} seats)</span>
                </span>
                <span className="text-neutral-600">{d.timesDriven} times driven</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-400">No members with 2+ drives yet.</p>
        )}
      </section>

      {/* Frequent No-Shows */}
      <section className="mb-8 rounded border border-neutral-200 p-4">
        <h2 className="mb-3 font-medium">Frequent No-Shows (2+ missed events)</h2>
        {data.frequentNoShows.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {data.frequentNoShows.map((n) => (
              <li key={n.id} className="flex items-center justify-between text-sm">
                <span className="font-medium">{n.name}</span>
                <span className="text-red-600">{n.noShowCount} no-shows</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-400">No members with 2+ no-shows.</p>
        )}
      </section>

      {/* Officer Notes */}
      <section className="mb-8 rounded border border-neutral-200 p-4">
        <h2 className="mb-3 font-medium">Officer Notes on Members</h2>
        {data.memberStats
          .filter((m) => m.officerNotes)
          .map((m) => (
            <div key={m.id} className="mb-3 rounded border border-neutral-200 p-3">
              <p className="font-medium">{m.name} <span className="text-sm text-neutral-500">({ROLE_LABELS[m.role]})</span></p>
              <p className="mt-1 text-sm text-neutral-600">{m.officerNotes}</p>
            </div>
          ))}
        {data.memberStats.every((m) => !m.officerNotes) && (
          <p className="text-sm text-neutral-400">No officer notes recorded.</p>
        )}
      </section>

      {/* Past Events Summary */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-medium">Past Events (Last Year)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-neutral-500 border-b border-neutral-200">
                <th className="pb-2 pr-4">Date</th>
                <th className="pb-2 pr-4">Event</th>
                <th className="pb-2 pr-4">Location</th>
                <th className="pb-2 pr-4">RSVPs</th>
                <th className="pb-2 pr-4">Attended</th>
                <th className="pb-2">No-Shows</th>
              </tr>
            </thead>
            <tbody>
              {data.eventSummary.length === 0 ? (
                <tr>
                  <td className="py-4 text-center text-neutral-400" colSpan={6}>
                    No past events in the last year
                  </td>
                </tr>
              ) : (
                data.eventSummary.map((e) => (
                  <tr key={e.id} className="border-b border-neutral-100">
                    <td className="py-2 pr-4">{e.date}</td>
                    <td className="py-2 pr-4 font-medium">{e.title}</td>
                    <td className="py-2 pr-4 text-neutral-500">{e.location ?? "&mdash;"}</td>
                    <td className="py-2 pr-4">{e.rsvpCount}</td>
                    <td className="py-2 pr-4">{e.attendedCount}</td>
                    <td className="py-2">{e.noShowCount > 0 ? <span className="text-red-600">{e.noShowCount}</span> : 0}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Member Details */}
      <section>
        <h2 className="mb-3 text-lg font-medium">All Members Detail</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-neutral-500 border-b border-neutral-200">
                <th className="pb-2 pr-4">Member</th>
                <th className="pb-2 pr-4">Role</th>
                <th className="pb-2 pr-4">Approved Hrs</th>
                <th className="pb-2 pr-4">Attended</th>
                <th className="pb-2 pr-4">RSVP&rsquo;d</th>
                <th className="pb-2 pr-4">No-Shows</th>
                <th className="pb-2 pr-4">Drives</th>
                <th className="pb-2 pr-4">Vehicle</th>
              </tr>
            </thead>
            <tbody>
              {data.memberStats.map((m) => (
                <tr key={m.id} className="border-b border-neutral-100">
                  <td className="py-2 pr-4">{m.name}</td>
                  <td className="py-2 pr-4">{ROLE_LABELS[m.role]}</td>
                  <td className="py-2 pr-4">{m.approvedHours.toFixed(1)}</td>
                  <td className="py-2 pr-4">{m.eventsAttended}</td>
                  <td className="py-2 pr-4">{m.eventsRsvpd}</td>
                  <td className="py-2 pr-4">{m.noShowCount > 0 ? <span className="text-red-600">{m.noShowCount}</span> : 0}</td>
                  <td className="py-2 pr-4">{m.timesDriven}</td>
                  <td className="py-2 pr-4">{m.hasVehicle ? `${m.vehicleSeats ?? "?"} seats` : "&mdash;"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}