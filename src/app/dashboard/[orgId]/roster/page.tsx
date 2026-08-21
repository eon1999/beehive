import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { canManageRoles, ROLE_LABELS } from "@/lib/permissions";
import { updateMemberRole, updateMemberNotes } from "@/lib/actions/roster";
import type { MemberRole } from "@prisma/client";
import Link from "next/link";
import { HexAvatar } from "@/components/HexAvatar";

export default async function RosterPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const members = await prisma.membership.findMany({
    where: { organizationId: orgId },
    include: {
      user: true,
      hoursLogs: { where: { status: "APPROVED" }, select: { hours: true } }
    },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  const canEdit = canManageRoles(membership.role);

  async function roleAction(formData: FormData) {
    "use server";
    const membershipId = formData.get("membershipId") as string;
    const role = formData.get("role") as MemberRole;
    await updateMemberRole(orgId, membershipId, role);
  }

  async function notesAction(formData: FormData) {
    "use server";
    const membershipId = formData.get("membershipId") as string;
    const notes = formData.get("notes") as string;
    await updateMemberNotes(orgId, membershipId, notes);
  }

  // Get initials helper
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  // All members are active (no status field in schema)
  const statusClasses = {
    label: "Active",
    color: "text-hive-status-success",
    bg: "bg-hive-status-success-bg",
  };

  return (
    <div className="float-in space-y-4.5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4.5">
        <h1 className="text-page-title-lg">Roster</h1>
        {canEdit && (
          <Link
            href={`/dashboard/${orgId}/join`}
            className="btn-primary text-[14px] px-4.5 py-2.5 rounded-[11px]"
          >
            + Invite members
          </Link>
        )}
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search members..."
        className="input w-full max-w-md"
        aria-label="Search members"
      />

      {/* Members Table */}
      <div className="card overflow-hidden">
        {/* Table Header */}
        <div className="table-header" style={{ gridTemplateColumns: "2fr 1.2fr 1fr 1fr" }}>
          <div>Name</div>
          <div>Role</div>
          <div>Hours</div>
          <div>Status</div>
        </div>

        {/* Table Rows */}
        {members.map((m) => {
          const totalHours = m.hoursLogs?.reduce((sum: number, l: { hours: number }) => sum + l.hours, 0) || 0;

          return (
            <div
              key={m.id}
              className="table-row"
              style={{ gridTemplateColumns: "2fr 1.2fr 1fr 1fr" }}
            >
              <div className="flex items-center gap-2.5">
                <HexAvatar name={m.user.name || "?"} size="sm" />
                <span className="font-bold text-body-sm">{m.user.name}</span>
              </div>
              <div className="text-hive-text-secondary">
                {canEdit ? (
                  <form action={roleAction} className="flex items-center gap-1.5">
                    <input type="hidden" name="membershipId" value={m.id} />
                    <select
                      name="role"
                      defaultValue={m.role}
                      className="select text-sm py-1 px-2 min-w-[140px]"
                      aria-label={`Change role for ${m.user.name}`}
                    >
                      {Object.entries(ROLE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="btn-outline text-xs px-2 py-1 rounded-[9px]"
                    >
                      Update
                    </button>
                  </form>
                ) : (
                  <span className="font-medium">{ROLE_LABELS[m.role]}</span>
                )}
              </div>
              <div className="font-bold text-body-sm">
                {totalHours.toFixed(1)}h
              </div>
              <div>
                <span
                  className={`pill pill-sm ${statusClasses.color} ${statusClasses.bg}`}
                >
                  {statusClasses.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
