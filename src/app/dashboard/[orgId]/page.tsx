import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { notFound } from "next/navigation";
import { isOfficer } from "@/lib/permissions";
import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { HexAvatar } from "@/components/HexAvatar";
import { formatRelativeTime } from "@/lib/utils/helpers";

export default async function DashboardHome({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const officer = isOfficer(membership.role);
  const me = membership.user.name || "Member";

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const [
    upcomingCount,
    memberCount,
    pendingHoursCount,
    approvedHoursTotal,
    myApprovedHours,
    myPendingHours,
    nextEvent,
    recentMyHours,
    leaderboard,
    pendingApprovals,
  ] = await Promise.all([
    prisma.event.count({ where: { organizationId: orgId, startsAt: { gte: new Date() } } }),
    prisma.membership.count({ where: { organizationId: orgId } }),
    prisma.hoursLog.count({ where: { status: "PENDING", membership: { organizationId: orgId } } }),
    prisma.hoursLog.aggregate({ where: { status: "APPROVED", membership: { organizationId: orgId } }, _sum: { hours: true } }),
    prisma.hoursLog.aggregate({ where: { membershipId: membership.id, status: "APPROVED" }, _sum: { hours: true } }),
    prisma.hoursLog.aggregate({ where: { membershipId: membership.id, status: "PENDING" }, _sum: { hours: true } }),
    prisma.event.findFirst({
      where: { organizationId: orgId, startsAt: { gte: new Date() }, rsvps: { some: { membershipId: membership.id, status: "GOING" } } },
      orderBy: { startsAt: "asc" },
      select: { title: true, startsAt: true },
    }),
    prisma.hoursLog.findMany({
      where: { membershipId: membership.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, hours: true, status: true, createdAt: true, event: { select: { id: true, title: true } } },
    }),
    prisma.membership.findMany({
      where: { organizationId: orgId },
      include: { user: true, hoursLogs: { where: { status: "APPROVED" }, select: { hours: true } } },
      take: 10,
    }),
    officer
      ? prisma.hoursLog.findMany({
          where: { status: "PENDING", membership: { organizationId: orgId } },
          orderBy: { createdAt: "asc" },
          take: 3,
          select: {
            id: true, hours: true, createdAt: true, status: true,
            membership: { select: { user: { select: { name: true } } } },
            event: { select: { id: true, title: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const rankedLeaderboard = leaderboard
    .map((m) => ({
      name: m.user.name || "Unknown",
      hours: m.hoursLogs.reduce((sum, l) => sum + l.hours, 0),
      isMe: m.id === membership.id,
      id: m.id,
    }))
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 5);

  const upcomingEvents = (
    await prisma.event.findMany({
      where: { organizationId: orgId, startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
      take: 5,
      select: {
        id: true, title: true, location: true, startsAt: true, capacity: true,
        _count: { select: { rsvps: true } },
      },
    })
  ).map((event) => ({ ...event, category: null }));

  const formatDateLabel = (date: Date) =>
    date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

  const getProgressPercent = (rsvps: number, capacity: number | null) =>
    capacity ? Math.round((rsvps / capacity) * 100) : 0;

  const rankColors = ["#E9950C", "#B7AC99", "#C88A4B", "#B7AC99", "#B7AC99"];
  const avatarColors = ["#E9950C", "#E8734A", "#5FAE77", "#7A8FB8", "#C77DA8", "#7F9E6B", "#C88A4B"];
  const getAvatarColor = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return avatarColors[Math.abs(hash) % avatarColors.length];
  };

  return (
    <div className="float-in space-y-[18px]">
      {/* Greeting Banner */}
      <div className="relative overflow-hidden rounded-[20px] px-7 py-[26px] text-white" style={{ background: "linear-gradient(125deg, #F3AE3E 0%, #E9950C 58%, #D5850A 100%)", boxShadow: "0 10px 26px rgba(214,133,10,.22)" }}>
        <div className="absolute opacity-[.12]" style={{ width: 150, height: 170, clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)", background: "#fff", top: -46, right: 44 }} />
        <div className="absolute opacity-[.1]" style={{ width: 96, height: 108, clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)", background: "#fff", bottom: -40, right: 150 }} />
        <div className="relative">
          <div className="font-bold text-[13px] opacity-[.92]">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · {memberCount} members
          </div>
          <h1 className="greeting mt-[7px] mb-[5px]">
            {greeting}, {officer ? (membership.user.name?.split(" ")[0] || "Officer") : me.split(" ")[0]} 👋
          </h1>
          <p className="greeting-sub max-w-[540px]">
            {officer
              ? "Here's what's buzzing today — " + upcomingCount + " events scheduled and " + memberCount + " members in your org."
              : "You've logged " + (myApprovedHours._sum.hours?.toFixed(0) || "0") + " hours this semester. Keep up the great work!"}
          </p>
          <div className="flex gap-2.5 mt-[18px]">
            {officer ? (
              <>
                <Link href={"/dashboard/" + orgId + "/events/new"} className="inline-block border-none cursor-pointer bg-white font-extrabold text-[13.5px] py-[11px] px-[18px] rounded-[11px]" style={{ color: "#B07308" }}>Create an event</Link>
                <Link href={"/dashboard/" + orgId + "/events"} className="inline-block border border-white/50 cursor-pointer bg-white/15 text-white font-extrabold text-[13.5px] py-[11px] px-[18px] rounded-[11px]">View schedule</Link>
              </>
            ) : (
              <>
                <Link href={"/dashboard/" + orgId + "/events"} className="inline-block border-none cursor-pointer bg-white font-extrabold text-[13.5px] py-[11px] px-[18px] rounded-[11px]" style={{ color: "#B07308" }}>Find events</Link>
                <Link href={"/dashboard/" + orgId + "/hours"} className="inline-block border border-white/50 cursor-pointer bg-white/15 text-white font-extrabold text-[13.5px] py-[11px] px-[18px] rounded-[11px]">Log hours</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      {officer ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Hours this month" value={approvedHoursTotal._sum.hours?.toFixed(0) || "0"} sub="total logged" />
          <StatCard label="Active members" value={String(memberCount)} sub="in your org" />
          <StatCard label="Upcoming events" value={String(upcomingCount)} sub="scheduled" />
          <StatCard label="Pending approvals" value={String(pendingHoursCount)} sub="awaiting review" accent />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="My hours this month" value={myApprovedHours._sum.hours?.toFixed(0) || "0"} sub={myPendingHours._sum.hours ? "+" + myPendingHours._sum.hours.toFixed(1) + "h pending" : "this semester"} />
          <StatCard label="Next event" value={nextEvent ? nextEvent.title.split(" ").slice(0, 2).join(" ") : "None yet"} sub={nextEvent ? formatDateLabel(nextEvent.startsAt) : "RSVP to an event"} />
          <StatCard label="Recognition" value="Keep going!" sub="Log more hours for badges" accent />
        </div>
      )}

      {/* Two-column body */}
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr] items-start">
        {/* Left column */}
        <div className="flex flex-col gap-5">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-h5 font-heading">Upcoming events</h2>
              <Link href={"/dashboard/" + orgId + "/events"} className="text-[13px] font-extrabold text-hive-accent-deep hover:underline">Full schedule →</Link>
            </div>
            <div className="mt-[11px] space-y-2.5">
              {upcomingEvents.length === 0 ? (
                <p className="text-hive-muted py-4 text-center text-[13px]">No upcoming events yet.</p>
              ) : (
                upcomingEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={"/dashboard/" + orgId + "/events/" + event.id}
                    className="flex items-center gap-3.5 p-3.5 rounded-[14px] bg-hive-cream transition-colors hover:bg-hive-bg-row-hover"
                  >
                    <div className="w-[76px] flex-none">
                      <div className="text-[11px] font-extrabold text-hive-muted uppercase tracking-[0.03em]">{formatDateLabel(event.startsAt).split(",")[0]}</div>
                      <div className="font-extrabold text-[14px] font-heading text-hive-honey-deep mt-px">{formatTime(event.startsAt)}</div>
                    </div>
                    <div className="w-px h-9 bg-hive-line flex-none" />
                    <div className="flex-1 min-w-0">
                      <div className="font-extrabold text-[14.5px] text-hive-ink truncate">{event.title}</div>
                      <div className="text-[12.5px] text-hive-muted mt-px">{event.location || "No location"}</div>
                    </div>
                    <div className="text-right flex-none">
                      <div className="font-extrabold text-[13px] text-hive-ink">{event._count.rsvps}/{event.capacity || "∞"}</div>
                      {event.capacity && (
                        <div className="w-[66px] h-[6px] bg-[#E7DBC5] rounded-[3px] mt-1.5 overflow-hidden">
                          <div className="h-full rounded-[3px]" style={{ width: getProgressPercent(event._count.rsvps, event.capacity) + "%", background: "#E9950C" }} />
                        </div>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>

          {officer && pendingApprovals.length > 0 && (
            <section className="card p-5">
              <h2 className="text-h5 font-heading mb-3">Pending hour approvals</h2>
              <div className="space-y-2.5">
                {pendingApprovals.map((log) => (
                  <div key={log.id} className="flex items-center gap-3.5 p-3.5 rounded-[14px] bg-hive-cream">
                    <HexAvatar name={log.membership.user.name || "?"} size="sm" color={getAvatarColor(log.membership.user.name || "")} />
                    <div className="flex-1 min-w-0">
                      <p className="font-extrabold text-[14px] text-hive-ink">
                        {log.membership.user.name} <span className="font-semibold text-hive-muted">logged</span> {log.hours}h
                      </p>
                      <p className="text-[12px] text-hive-muted mt-px">{ log.event?.title} · {formatRelativeTime(log.createdAt)}</p>
                    </div>
                    <form action={async () => { "use server"; const { reviewHours } = await import("@/lib/actions/hours"); await reviewHours(orgId, log.id, "APPROVED"); }}>
                      <button type="submit" className="btn-success text-[13px] px-3.5 py-1.5 rounded-[9px]">Approve</button>
                    </form>
                    <form action={async () => { "use server"; const { reviewHours } = await import("@/lib/actions/hours"); await reviewHours(orgId, log.id, "REJECTED"); }}>
                      <button type="submit" className="btn-danger text-[13px] px-3.5 py-1.5 rounded-[9px]">Deny</button>
                    </form>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!officer && recentMyHours.length > 0 && (
            <section className="card p-5">
              <h2 className="text-h5 font-heading mb-3">My recent hours</h2>
              {recentMyHours.map((log) => (
                <div key={log.id} className="flex items-center justify-between py-3 border-t border-hive-line first:border-t-0">
                  <p className="text-[13.5px] font-semibold">{log.event?.title || "General"}</p>
                  <div className="flex items-center gap-2.5">
                    <span className="text-[13px] text-hive-muted font-bold">{log.hours}h</span>
                    <span className={"pill pill-sm " + (log.status === "APPROVED" ? "pill-success" : log.status === "PENDING" ? "pill-pending" : "pill-danger")}>{log.status}</span>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Right column */}
        <aside className="flex flex-col gap-5">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-h5 font-heading">Top performers</h2>
              <span className="text-[12.5px] font-extrabold text-hive-muted">This semester</span>
            </div>
            <div className="mt-1.5">
              {rankedLeaderboard.map((member, idx) => (
                <div key={member.id} className="flex items-center gap-3 py-[11px] border-t border-hive-line first:border-t-0">
                  <span className="font-extrabold text-[14px] font-heading w-[14px]" style={{ color: rankColors[idx] || "#B7AC99" }}>{idx + 1}</span>
                  <HexAvatar name={member.name} size="sm" color={getAvatarColor(member.name)} />
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-[14px] text-hive-ink">
                      {member.name}{member.isMe && <span className="font-semibold text-hive-accent-deep ml-1">(you)</span>}
                    </div>
                  </div>
                  <span className="font-extrabold text-[15px] font-heading text-hive-ink">{member.hours.toFixed(0)}h</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-h5 font-heading">Drivers on call</h2>
              <span className="text-[12.5px] font-extrabold text-hive-muted">Carpools</span>
            </div>
            <p className="text-[12.5px] text-hive-faint mt-3">Driver info will appear here when members update their vehicle status.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

async function approveHoursAction(formData: FormData) {
  "use server";
  const { reviewHours } = await import("@/lib/actions/hours");
  await reviewHours(formData.get("orgId") as string, formData.get("hoursLogId") as string, "APPROVED");
}

async function denyHoursAction(formData: FormData) {
  "use server";
  const { reviewHours } = await import("@/lib/actions/hours");
  await reviewHours(formData.get("orgId") as string, formData.get("hoursLogId") as string, "REJECTED");
}
