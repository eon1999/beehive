import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { canManageRoles, ROLE_LABELS } from "@/lib/permissions";
import { updateMemberRole, updateMemberNotes } from "@/lib/actions/roster";
import type { MemberRole } from "@prisma/client";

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
    include: { user: true },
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

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Roster</h1>
      <div className="flex flex-col gap-3">
        {members.map((m) => (
          <div key={m.id} className="rounded border border-neutral-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{m.user.name}</p>
                <p className="text-sm text-neutral-500">{m.user.email}</p>
                <p className="text-xs text-neutral-400">
                  {m.hasVehicle ? `Has a car · ${m.vehicleSeats ?? "?"} seats` : "No vehicle listed"}
                </p>
              </div>

              {canEdit ? (
                <form action={roleAction} className="flex items-center gap-2">
                  <input type="hidden" name="membershipId" value={m.id} />
                  <select
                    name="role"
                    defaultValue={m.role}
                    className="rounded border border-neutral-300 px-2 py-1 text-sm"
                  >
                    {Object.entries(ROLE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-50">
                    Update
                  </button>
                </form>
              ) : (
                <span className="text-sm text-neutral-500">{ROLE_LABELS[m.role]}</span>
              )}
            </div>

            {canEdit && (
              <form action={notesAction} className="mt-3 flex gap-2">
                <input type="hidden" name="membershipId" value={m.id} />
                <input
                  name="notes"
                  defaultValue={m.notes ?? ""}
                  placeholder="Officer notes (only visible to officers)"
                  className="flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
                />
                <button className="rounded border border-neutral-300 px-2 py-1 text-sm hover:bg-neutral-50">
                  Save
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
