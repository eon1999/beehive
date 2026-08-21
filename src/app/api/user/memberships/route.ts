import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const memberships = await prisma.membership.findMany({
    where: { userId: session.user.id },
    include: { organization: true },
  });

  return Response.json(
    memberships.map((m) => ({
      id: m.id,
      role: m.role,
      organizationId: m.organizationId,
      organizationName: m.organization.name,
    }))
  );
}