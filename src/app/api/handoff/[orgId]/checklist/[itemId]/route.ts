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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string; itemId: string }> }
) {
  const { orgId, itemId } = await params;
  const verified = await verifyOfficer(orgId);
  if (verified.error) return verified.error;

  const item = await prisma.handoffChecklistItem.findUnique({
    where: { id: itemId },
    select: { organizationId: true },
  });
  if (!item || item.organizationId !== orgId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.handoffChecklistItem.delete({ where: { id: itemId } });
  return NextResponse.json({ success: true });
}