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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await params;
  const verified = await verifyOfficer(orgId);
  if (verified.error) return verified.error;

  const items = await prisma.handoffChecklistItem.findMany({
    where: { organizationId: orgId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, label: true, done: true, sortOrder: true },
  });
  return NextResponse.json(items);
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
    const { label } = body;

    if (!label || typeof label !== "string") {
      return NextResponse.json({ error: "Label is required" }, { status: 400 });
    }

    const maxOrder = await prisma.handoffChecklistItem.aggregate({
      where: { organizationId: orgId },
      _max: { sortOrder: true },
    });
    const newSortOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    const item = await prisma.handoffChecklistItem.create({
      data: {
        label: label.trim(),
        done: false,
        sortOrder: newSortOrder,
        organizationId: orgId,
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await params;
  const verified = await verifyOfficer(orgId);
  if (verified.error) return verified.error;

  try {
    const body = await request.json();
    const { itemId, done } = body;

    if (!itemId || typeof done !== "boolean") {
      return NextResponse.json({ error: "itemId and done are required" }, { status: 400 });
    }

    const item = await prisma.handoffChecklistItem.update({
      where: { id: itemId },
      data: { done },
    });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}