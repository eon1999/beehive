import { notFound } from "next/navigation";
import { getMembership } from "@/lib/actions/org";
import { isOfficer, ROLE_LABELS } from "@/lib/permissions";
import { getHandoffData } from "@/lib/actions/handoff";
import { ChecklistSection } from "@/components/ChecklistSection";

export default async function HandoffPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) notFound();

  const data = await getHandoffData(orgId);

  // Build successor role keys from actual roles in the org
  const officerRoles = ["PRESIDENT", "VICE_PRESIDENT", "SECRETARY", "TREASURER", "OFFICER"] as const;
  const successorRoles = officerRoles.map((roleKey) => {
    const assignment = data.successorAssignments.find((a) => a.roleKey === roleKey);
    const successor = assignment?.successorId
      ? data.memberStats.find((m) => m.id === assignment.successorId)
      : null;
    return {
      key: roleKey,
      label: ROLE_LABELS[roleKey] || roleKey,
      assignedName: successor?.name,
      assignedId: successor?.id,
    };
  });

  // Member options for dropdown (all members)
  const memberOptions = data.memberStats.map((m) => ({
    value: m.id,
    label: m.name,
  }));

  const apiBase = `/api/handoff/${orgId}`;

  return (
    <div className="float-in max-w-4xl space-y-5.5">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-page-title-lg mb-1.5">Officer handoff</h1>
        <p className="text-body-sm text-hive-text-secondary">
          Wrap up the term and get the next officers set up before you go.
        </p>
      </div>

      {/* Transition Checklist */}
      <ChecklistSection
        items={data.checklistItems.map((item) => ({
          id: item.id,
          label: item.label,
          done: item.done,
        }))}
        onToggle={(itemId, done) =>
          fetch(`${apiBase}/checklist`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ itemId, done }),
          })
        }
        onAdd={(label) =>
          fetch(`${apiBase}/checklist`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ label }),
          })
        }
        onDelete={(itemId) =>
          fetch(`${apiBase}/checklist/${itemId}`, { method: "DELETE" })
        }
      />

      {/* Assign Successors */}
      <section className="card-lg p-5.5">
        <h2 className="text-card-title mb-3.5">Assign successors</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {successorRoles.map((role) => (
            <div key={role.key}>
              <label
                htmlFor={`successor-${role.key}`}
                className="form-label"
              >
                Next {role.label}
              </label>
              <select
                id={`successor-${role.key}`}
                className="select"
                defaultValue={role.assignedId || ""}
                aria-label={`Select next ${role.label}`}
                onChange={(e) => {
                  const successorId = e.target.value || null;
                  fetch(`${apiBase}/successor`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ roleKey: role.key, successorId }),
                  });
                }}
              >
                <option value="">Not selected</option>
                {memberOptions.map((member) => (
                  <option key={member.value} value={member.value}>
                    {member.label}
                  </option>
                ))}
              </select>
              {role.assignedName && (
                <p className="text-body-xs text-hive-accent-deep mt-1">
                  Currently: {role.assignedName}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Summary Stats */}
      <section className="card-lg p-5.5">
        <h2 className="text-card-title mb-3.5">Term summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-hive-bg-row-hover rounded-[10px]">
            <p className="text-2xl font-bold text-hive-text-primary">
              {data.totalMembers}
            </p>
            <p className="text-body-xs text-hive-text-tertiary">Total members</p>
          </div>
          <div className="p-3 bg-hive-bg-row-hover rounded-[10px]">
            <p className="text-2xl font-bold text-hive-text-primary">
              {data.totalEvents}
            </p>
            <p className="text-body-xs text-hive-text-tertiary">Events held</p>
          </div>
          <div className="p-3 bg-hive-bg-row-hover rounded-[10px]">
            <p className="text-2xl font-bold text-hive-text-primary">
              {data.totalApprovedHours.toFixed(1)}
            </p>
            <p className="text-body-xs text-hive-text-tertiary">Approved hours</p>
          </div>
          <div className="p-3 bg-hive-bg-row-hover rounded-[10px]">
            <p className="text-2xl font-bold text-hive-text-primary">
              {data.checklistItems.filter((i) => i.done).length} / {data.checklistItems.length}
            </p>
            <p className="text-body-xs text-hive-text-tertiary">Checklist complete</p>
          </div>
        </div>
      </section>
    </div>
  );
}