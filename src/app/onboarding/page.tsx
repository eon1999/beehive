"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { CreateClubAction } from "./actions";
import { Logo } from "@/components/Logo";

export default function OnboardingLanding() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session?.user?.id) {
      router.push("/signin");
      return;
    }

    // Check memberships via server action
    checkMemberships();
  }, [session, status, router]);

  const checkMemberships = async () => {
    try {
      const response = await fetch("/api/user/memberships");
      if (response.ok) {
        const memberships = await response.json();
        if (memberships.length === 1) {
          router.push(`/dashboard/${memberships[0].organizationId}`);
        }
      }
    } catch (error) {
      // Silently fail - user will be directed to onboarding to choose/join club
    }
  };

  // Show loading state while checking auth
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-hive-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-hive-accent" />
      </div>
    );
  }

  // Don't render anything if not authenticated (will redirect)
  if (!session?.user?.id) {
    return null;
  }

  return (
    <div className="min-h-screen bg-hive-bg flex flex-col">
      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto max-w-[1280px] px-5 h-[68px] flex items-center justify-between">
          <Logo size="md" variant="gradient" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-xl">
          <div className="text-center mb-10">
            <h1 className="text-page-title mb-2">Welcome to Beehive</h1>
            <p className="text-body-sm text-hive-text-secondary">
              Volunteer club management for officers and members
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Start a new club */}
            <form
              action={CreateClubAction}
              className="bg-white rounded-[18px] p-6 flex flex-col h-full border border-hive-line" style={{ boxShadow: "0 2px 12px rgba(150,110,30,0.05)" }}
            >
              <h2 className="text-card-title mb-1">Start a new club</h2>
              <p className="text-body-sm text-hive-text-secondary mb-4">
                You&apos;ll become the President and get an invite code for your
                officers and members.
              </p>
              <input
                name="name"
                placeholder="Club name"
                required
                className="input mb-3"
              />
              <button type="submit" className="btn-primary">
                Create club
              </button>
            </form>

            {/* Join an existing club */}
            <div className="card p-6 flex flex-col h-full">
              <h2 className="text-card-title mb-1">Join an existing club</h2>
              <p className="text-body-sm text-hive-text-secondary mb-4">
                Ask an officer for your club&apos;s invite code.
              </p>
              <Link
                href="/onboarding/join"
                className="btn-primary"
              >
                Join club
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}