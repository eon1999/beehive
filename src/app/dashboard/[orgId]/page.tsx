import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function DashboardHome({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const [upcomingCount, memberCount, pendingHours] = await Promise.all([
    prisma.event.count({ where: { organizationId: orgId, startsAt: { gte: new Date() } } }),
    prisma.membership.count({ where: { organizationId: orgId } }),
    prisma.hoursLog.count({
      where: { status: "PENDING", membership: { organizationId: orgId } },
    }),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Overview</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Link
          href={`/dashboard/${orgId}/events`}
          className="rounded border border-neutral-200 p-4 hover:bg-neutral-50"
        >
          <p className="text-2xl font-semibold">{upcomingCount}</p>
          <p className="text-sm text-neutral-500">Upcoming events</p>
        </Link>
        <Link
          href={`/dashboard/${orgId}/roster`}
          className="rounded border border-neutral-200 p-4 hover:bg-neutral-50"
        >
          <p className="text-2xl font-semibold">{memberCount}</p>
          <p className="text-sm text-neutral-500">Members</p>
        </Link>
        <Link
          href={`/dashboard/${orgId}/hours`}
          className="rounded border border-neutral-200 p-4 hover:bg-neutral-50"
        >
          <p className="text-2xl font-semibold">{pendingHours}</p>
          <p className="text-sm text-neutral-500">Hours awaiting approval</p>
        </Link>
      </div>

      <div className="mt-8 rounded border border-neutral-200 p-4">
        <p className="text-sm text-neutral-500">Invite code for your club</p>
        <p className="font-mono text-lg">{membership.organization.inviteCode}</p>
      </div>
    </div>
  );
}
