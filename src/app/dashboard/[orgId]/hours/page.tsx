import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { logHours, reviewHours } from "@/lib/actions/hours";
import Link from "next/link";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { HexAvatar } from "@/components/HexAvatar";

export default async function HoursPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const officer = isOfficer(membership.role);

  const [
    myLogs,
    myApprovedTotal,
    pendingQueue,
    leaderboardData,
  ] = await Promise.all([
    prisma.hoursLog.findMany({
      where: { membershipId: membership.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        hours: true,
        status: true,
        createdAt: true,
        event: { select: { id: true, title: true } },
        membership: { select: { user: { select: { name: true } } } },
      },
    }),
    prisma.hoursLog.aggregate({
      where: { membershipId: membership.id, status: "APPROVED" },
      _sum: { hours: true },
    }),
    officer
      ? prisma.hoursLog.findMany({
          where: { status: "PENDING", membership: { organizationId: orgId } },
          select: {
            id: true,
            hours: true,
            createdAt: true,
            status: true,
            membership: { select: { user: { select: { name: true } } } },
            event: { select: { id: true, title: true } },
          },
          orderBy: { createdAt: "asc" },
        })
      : Promise.resolve([]),
    prisma.membership.findMany({
      where: { organizationId: orgId },
      include: {
        user: true,
        hoursLogs: { where: { status: "APPROVED" }, select: { hours: true } },
      },
      take: 10,
    }),
  ]);

  // Calculate leaderboard
  const rankedLeaderboard = leaderboardData
    .map((m) => ({
      name: m.user.name || "Unknown",
      hours: m.hoursLogs.reduce((sum, l) => sum + l.hours, 0),
      isMe: m.id === membership.id,
    }))
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 5);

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

  const formatDateLabel = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "pill-success";
      case "PENDING":
        return "pill-pending";
      case "REJECTED":
        return "pill-danger";
      default:
        return "bg-hive-border-divider text-hive-text-tertiary";
    }
  };

  return (
    <div className="float-in space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-page-title-lg mb-1">
          {officer ? "Hours" : "My hours"}
        </h1>
        <p className="text-body-sm text-hive-text-secondary">
          Approved total:{' '}
          <span className="font-bold text-hive-text-primary">
            {myApprovedTotal._sum.hours?.toFixed(1) || 0} hrs
          </span>
        </p>
      </div>

      {/* Member: Log New Hours */}
      {!officer && (
        <section className="card p-5">
          <h2 className="text-card-title mb-3.5">Log new hours</h2>
          <form action={logGeneralHoursAction} className="flex flex-wrap gap-2.5 items-end">
            <div className="flex-1 min-w-[180px]">
              <label className="form-label">Event</label>
              <select name="eventId" className="select">
                <option value="">General (no event)</option>
                {myLogs
                  .filter((l) => l.event)
                  .map((l) => (
                    <option key={l.event!.id} value={l.event!.id}>
                      {l.event!.title}
                    </option>
                  ))}
              </select>
            </div>
            <div className="w-24">
              <label className="form-label">Hours</label>
              <input
                name="hours"
                type="number"
                step="0.25"
                min="0.25"
                placeholder="2.5"
                required
                className="input"
              />
            </div>
            <div>
              <label className="form-label invisible">Note</label>
              <input
                name="note"
                placeholder="What did you do?"
                className="input"
              />
            </div>
            <button type="submit" className="btn-primary px-4 py-2.5 rounded-[10px]">
              Submit
            </button>
          </form>
          <p className="text-body-xs text-hive-text-tertiary mt-2">
            Submitted hours go to an officer for approval before they count
            toward your total.
          </p>
        </section>
      )}

      {/* Officer: Pending Approvals */}
      {officer && (
        <section className="space-y-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-card-title">Pending approvals</h2>
          </div>
          <div className="card">
            {pendingQueue.length === 0 ? (
              <p className="p-5 text-center text-hive-text-tertiary">Nothing waiting on you.</p>
            ) : (
              <div className="divide-y divide-hive-border-divider">
                {pendingQueue.map((log) => (
                  <div key={log.id} className="p-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5">
                        <HexAvatar name={log.membership.user.name || "?"} size="sm" />
                        <p className="font-bold text-[14.5px]">
                          {log.membership.user.name} {' '}
                          <span className="font-normal text-hive-text-secondary">
                            logged
                          </span>{' '}
                          {log.hours}h
                        </p>
                      </div>
                      <p className="text-body-xs text-hive-text-tertiary mt-0.5">
                        {log.event?.title || "General"} ·{' '}
                        {formatRelativeTime(log.createdAt)}
                      </p>
                    </div>
                    <form action={approveAction} className="flex gap-2">
                      <input type="hidden" name="hoursLogId" value={log.id} />
                      <button
                        type="submit"
                        className="btn-success text-sm px-3.5 py-1.5 rounded-[9px]"
                      >
                        Approve
                      </button>
                    </form>
                    <form action={rejectAction} className="flex gap-2">
                      <input type="hidden" name="hoursLogId" value={log.id} />
                      <button
                        type="submit"
                        className="btn-danger text-sm px-3.5 py-1.5 rounded-[9px]"
                      >
                        Deny
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* History & Leaderboard */}
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: History */}
        <div>
          <h2 className="text-card-title mb-3">
            {officer ? "Approved history" : "My history"}
          </h2>
          <div className="card overflow-hidden">
            {myLogs.length === 0 ? (
              <p className="p-5 text-center text-hive-text-tertiary">
                {officer
                  ? "No hours logged yet."
                  : "No hours logged yet. Submit your first entry above!"}
              </p>
            ) : (
              <ul className="divide-y divide-hive-border-divider">
                {myLogs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between p-4 hover:bg-hive-bg-row-hover">
                    <div>
                      <p className="font-bold text-body-sm">
                        {log.event?.title || "General"}
                      </p>
                      <p className="text-body-xs text-hive-text-tertiary mt-0.5">
                        {officer
                          ? log.membership?.user?.name
                          : ""}{" "}
                        {formatDateLabel(log.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-body-sm text-hive-text-secondary font-bold">
                        {log.hours}h
                      </span>
                      <span className={`pill pill-sm ${getStatusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Leaderboard */}
        <aside className="hidden lg:block">
          <div className="card-lg p-5 sticky top-24">
            <h2 className="text-card-title-lg mb-3.5">Leaderboard</h2>
            <div className="space-y-2.5">
              {rankedLeaderboard.map((member, idx) => (
                <div
                  key={member.name}
                  className={`flex items-center gap-3 p-2.5 rounded-[10px] ${
                    member.isMe ? "bg-hive-bg-row-hover" : "bg-transparent"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-extrabold text-[12.5px] flex-shrink-0 ${
                      idx === 0
                        ? "bg-hive-accent text-hive-text-on-accent"
                        : "bg-hive-border-divider text-hive-text-secondary"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <HexAvatar name={member.name} size="sm" />
                  <div className="flex-1 min-w-0 font-bold text-body-sm">
                    {member.name}
                    {member.isMe && (
                      <span className="font-semibold text-hive-accent-deep ml-1">
                        (you)
                      </span>
                    )}
                  </div>
                  <span className="text-body-sm text-hive-text-secondary font-bold">
                    {member.hours.toFixed(1)}h
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}