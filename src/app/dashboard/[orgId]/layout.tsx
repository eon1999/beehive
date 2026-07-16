import Link from "next/link";
import { notFound } from "next/navigation";
import { getMembership } from "@/lib/actions/org";
import { signOut } from "@/auth";
import { isOfficer, ROLE_LABELS } from "@/lib/permissions";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const officer = isOfficer(membership.role);

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/signin" });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div>
            <p className="font-semibold">{membership.organization.name}</p>
            <p className="text-xs text-neutral-500">
              {membership.user.name} · {ROLE_LABELS[membership.role]}
            </p>
          </div>
          <form action={signOutAction}>
            <button className="text-sm text-neutral-500 underline">Sign out</button>
          </form>
        </div>
        <nav className="mx-auto flex max-w-4xl gap-4 px-4 pb-3 text-sm">
          <Link href={`/dashboard/${orgId}`}>Overview</Link>
          <Link href={`/dashboard/${orgId}/events`}>Events</Link>
          <Link href={`/dashboard/${orgId}/hours`}>Hours</Link>
          <Link href={`/dashboard/${orgId}/roster`}>Roster</Link>
          {officer && <Link href={`/dashboard/${orgId}/handoff`}>Handoff</Link>}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
}