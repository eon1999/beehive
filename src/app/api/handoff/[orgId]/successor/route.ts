import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";

async function verifyOfficer(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const membership = await getMembership(orgId);
  if (!membership || !isOfficer(membership.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { membership };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await params;
  const verified = await verifyOfficer(orgId);
  if (verified.error) return verified.error;

  try {
    const body = await request.json();
    const { roleKey, successorId } = body;

    if (!roleKey || typeof roleKey !== "string") {
      return NextResponse.json({ error: "roleKey is required" }, { status: 400 });
    }

    const validRoles = ["PRESIDENT", "VICE_PRESIDENT", "SECRETARY", "TREASURER", "OFFICER"];
    if (!validRoles.includes(roleKey)) {
      return NextResponse.json({ error: "Invalid roleKey" }, { status: 400 });
    }

    if (successorId === null || successorId === "") {
      await prisma.successorAssignment.delete({
        where: { organizationId_roleKey: { organizationId: orgId, roleKey } },
      }).catch(() => {});
      return NextResponse.json({ success: true, deleted: true });
    }

    if (typeof successorId !== "string") {
      return NextResponse.json({ error: "successorId must be a string or null" }, { status: 400 });
    }

    const successor = await prisma.membership.findFirst({
      where: { id: successorId, organizationId: orgId },
      select: { id: true, user: { select: { name: true } } },
    });
    if (!successor) {
      return NextResponse.json({ error: "Successor not found in this organization" }, { status: 404 });
    }

    const assignment = await prisma.successorAssignment.upsert({
      where: { organizationId_roleKey: { organizationId: orgId, roleKey } },
      update: { successorId },
      create: { organizationId: orgId, roleKey, successorId },
    });

    return NextResponse.json({ ...assignment, successorName: successor.user.name });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}