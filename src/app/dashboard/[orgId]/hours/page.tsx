import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { reviewHours, logHours } from "@/lib/actions/hours";
import { ExportButtons } from "./ExportButtons";

export default async function HoursPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const [myLogs, myApprovedTotal, pendingQueue] = await Promise.all([
    prisma.hoursLog.findMany({
      where: { membershipId: membership.id },
      orderBy: { createdAt: "desc" },
      include: { event: true },
    }),
    prisma.hoursLog.aggregate({
      where: { membershipId: membership.id, status: "APPROVED" },
      _sum: { hours: true },
    }),
    isOfficer(membership.role)
      ? prisma.hoursLog.findMany({
          where: { status: "PENDING", membership: { organizationId: orgId } },
          include: { membership: { include: { user: true } }, event: true },
          orderBy: { createdAt: "asc" },
        })
      : Promise.resolve([]),
  ]);

  async function logGeneralHoursAction(formData: FormData) {
    "use server";
    await logHours(orgId, formData);
  }

  async function approveAction(formData: FormData) {
    "use server";
    await reviewHours(orgId, formData.get("hoursLogId") as string, "APPROVED");
  }
  async function rejectAction(formData: FormData) {
    "use server";
    await reviewHours(orgId, formData.get("hoursLogId") as string, "REJECTED");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold">Hours</h1>
      <p className="mb-6 text-sm text-neutral-500">
        Approved total: <span className="font-medium">{myApprovedTotal._sum.hours ?? 0} hrs</span>
      </p>

      <ExportButtons orgId={orgId} isOfficer={isOfficer(membership.role)} />

      <section className="mb-6 rounded border border-neutral-200 p-4">
        <h2 className="mb-2 font-medium">Log hours not tied to a specific event</h2>
        <form action={logGeneralHoursAction} className="flex flex-wrap gap-2">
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
            placeholder="What did you do?"
            className="flex-1 rounded border border-neutral-300 px-3 py-2"
          />
          <button className="rounded bg-neutral-900 px-3 py-2 text-sm text-white hover:bg-neutral-700">
            Submit
          </button>
        </form>
      </section>

      <h2 className="mb-2 text-sm font-medium text-neutral-500">Your log</h2>
      <ul className="mb-8 flex flex-col gap-1">
        {myLogs.length === 0 && <p className="text-sm text-neutral-400">No hours logged yet.</p>}
        {myLogs.map((log) => (
          <li key={log.id} className="flex items-center justify-between rounded border border-neutral-200 px-3 py-2 text-sm">
            <span>
              {log.hours} hrs {log.event ? `· ${log.event.title}` : ""} {log.note ? `· ${log.note}` : ""}
            </span>
            <span
              className={
                log.status === "APPROVED"
                  ? "text-green-600"
                  : log.status === "REJECTED"
                  ? "text-red-600"
                  : "text-neutral-400"
              }
            >
              {log.status}
            </span>
          </li>
        ))}
      </ul>

      {isOfficer(membership.role) && (
        <>
          <h2 className="mb-2 text-sm font-medium text-neutral-500">Pending approval</h2>
          <ul className="flex flex-col gap-2">
            {pendingQueue.length === 0 && (
              <p className="text-sm text-neutral-400">Nothing waiting on you.</p>
            )}
            {pendingQueue.map((log) => (
              <li key={log.id} className="flex items-center justify-between rounded border border-neutral-200 px-3 py-2 text-sm">
                <span>
                  {log.membership.user.name} · {log.hours} hrs{" "}
                  {log.event ? `· ${log.event.title}` : ""} {log.note ? `· ${log.note}` : ""}
                </span>
                <span className="flex gap-2">
                  <form action={approveAction}>
                    <input type="hidden" name="hoursLogId" value={log.id} />
                    <button className="text-green-600 underline">Approve</button>
                  </form>
                  <form action={rejectAction}>
                    <input type="hidden" name="hoursLogId" value={log.id} />
                    <button className="text-red-600 underline">Reject</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}