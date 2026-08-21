import Link from "next/link";
import { notFound } from "next/navigation";
import { getMembership } from "@/lib/actions/org";
import { signOutAction } from "@/lib/actions/auth";
import { isOfficer, ROLE_LABELS } from "@/lib/permissions";
import { NavLinks } from "./nav-links";
import { Logo } from "@/components/Logo";
import { HexAvatar } from "@/components/HexAvatar";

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

  const navItems = officer
    ? [
        { href: `/dashboard/${orgId}`, label: "Dashboard" },
        { href: `/dashboard/${orgId}/events`, label: "Events" },
        { href: `/dashboard/${orgId}/roster`, label: "Team" },
        { href: `/dashboard/${orgId}/hours`, label: "Hours" },
        { href: `/dashboard/${orgId}/handoff`, label: "Handoff" },
      ]
    : [
        { href: `/dashboard/${orgId}`, label: "Dashboard" },
        { href: `/dashboard/${orgId}/events`, label: "Events" },
        { href: `/dashboard/${orgId}/hours`, label: "My Hours" },
      ];

  return (
    <div className="flex min-h-screen bg-hive-cream">
      {/* Sidebar */}
      <aside className="w-[252px] flex-none bg-white border-r border-hive-line flex flex-col py-[22px] px-4 sticky top-0 h-screen">
        {/* Logo + Org */}
        <div className="flex items-center gap-[11px] px-[6px] pt-[2px]">
          <Logo size="md" variant="gradient" />
          <div>
            <div className="font-extrabold text-[20px] font-heading text-hive-ink">Beehive</div>
            <div className="text-[11px] text-hive-muted font-bold mt-[-2px]">
              {membership.organization.name}
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-1 mt-[26px] flex-1">
          <NavLinks items={navItems} />
        </nav>

        {/* Viewing as / Role Toggle */}
        <div className="pt-4 border-t border-hive-line">
          <div className="text-[10.5px] font-extrabold tracking-[0.08em] text-hive-faint uppercase mb-2 px-[6px]">
            Viewing as
          </div>
          <div className="flex gap-1 bg-hive-cream rounded-xl p-1">
            <span
              className={`role-pill flex-1 text-center ${
                officer ? "role-pill-active" : "role-pill-inactive"
              }`}
            >
              Officer
            </span>
            <span
              className={`role-pill flex-1 text-center ${
                !officer ? "role-pill-active" : "role-pill-inactive"
              }`}
            >
              Member
            </span>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header — frosted glass */}
        <header className="glass-header h-[70px] flex-none border-b border-hive-line flex items-center gap-3.5 px-7 sticky top-0 z-10">
          {/* Search */}
          <div className="relative flex-1 max-w-[360px]">
            <input
              placeholder="Search shifts, people, orgs…"
              className="input h-[42px] pl-10"
              aria-label="Search"
            />
            <svg className="absolute left-[15px] top-[13px]" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C6B79E" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>

          <div className="flex-1" />

          {/* Auto-tracking indicator */}
          <div className="flex items-center gap-2 bg-[#EAF4EC] border border-[#CDE6D3] text-[#3C7A54] font-extrabold text-[12.5px] py-2 px-3.5 rounded-[20px]">
            <span className="w-2 h-2 rounded-full bg-hive-sage pulse-dot" />
            Auto-tracking hours
          </div>

          {/* Notification bell */}
          <button
            className="relative w-[42px] h-[42px] border border-hive-line bg-white rounded-xl grid place-items-center"
            aria-label="Notifications"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7A705F" strokeWidth="2" strokeLinejoin="round">
              <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
            </svg>
            <span className="absolute top-2 right-[9px] w-[9px] h-[9px] bg-hive-coral rounded-full border-2 border-white" />
          </button>

          <div className="w-px h-[30px] bg-hive-line" />

          {/* User info */}
          <div className="flex items-center gap-[11px]">
            <div className="text-right">
              <div className="font-extrabold text-[13.5px] text-hive-ink">
                {membership.user.name}
              </div>
              <div className="text-[11.5px] text-hive-muted font-bold">
                {ROLE_LABELS[membership.role]}
              </div>
            </div>
            <HexAvatar name={membership.user.name || "?"} size="md" />
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1280px] mx-auto px-7 py-[26px] pb-16">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
