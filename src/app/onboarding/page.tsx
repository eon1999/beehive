import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createOrganization, joinOrganization } from "@/lib/actions/org";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const memberships = await prisma.membership.findMany({
    where: { userId: session.user.id },
    include: { organization: true },
  });

  if (memberships.length === 1) {
    redirect(`/dashboard/${memberships[0].organizationId}`);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="mb-6 text-2xl font-semibold">Welcome to Beehive</h1>

      {memberships.length > 1 && (
        <div className="mb-10">
          <h2 className="mb-2 text-sm font-medium text-neutral-500">Your organizations</h2>
          <ul className="flex flex-col gap-2">
            {memberships.map((m) => (
              <li key={m.id}>
                <a
                  href={`/dashboard/${m.organizationId}`}
                  className="block rounded border border-neutral-300 px-3 py-2 hover:bg-neutral-50"
                >
                  {m.organization.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="mb-2 font-medium">Start a new club</h2>
          <p className="mb-3 text-sm text-neutral-500">
            You&apos;ll become the President and get an invite code for your officers and members.
          </p>
          <form action={createOrganization} className="flex flex-col gap-2">
            <input
              name="name"
              placeholder="Club name"
              required
              className="rounded border border-neutral-300 px-3 py-2"
            />
            <button className="rounded bg-neutral-900 px-3 py-2 text-white hover:bg-neutral-700">
              Create club
            </button>
          </form>
        </div>

        <div>
          <h2 className="mb-2 font-medium">Join an existing club</h2>
          <p className="mb-3 text-sm text-neutral-500">
            Ask an officer for your club&apos;s invite code.
          </p>
          <form action={joinOrganization} className="flex flex-col gap-2">
            <input
              name="inviteCode"
              placeholder="Invite code"
              required
              className="rounded border border-neutral-300 px-3 py-2"
            />
            <button className="rounded bg-neutral-900 px-3 py-2 text-white hover:bg-neutral-700">
              Join club
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
