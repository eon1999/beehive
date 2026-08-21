"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Membership {
  id: string;
  role: string;
  organizationId: string;
  organizationName: string;
}

export default function LandingPage() {
  const { data: session, status } = useSession();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      setLoadingMemberships(true);
      fetch("/api/user/memberships")
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) setMemberships(data);
        })
        .finally(() => setLoadingMemberships(false));
    }
  }, [session, status]);

  // Determine what to show in the nav/CTA
  const isAuthenticated = status === "authenticated";
  const hasMemberships = memberships.length > 0;
  const isLoading = status === "loading" || loadingMemberships;

  // No auto-redirect - users choose to go to dashboard via the CTA button

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Background decorative elements - hexagon motifs */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* Large decorative hexagons */}
          <div className="absolute -top-40 -right-40 w-[500px] h-[580px] hexagon hexagon-gradient opacity-10" />
          <div className="absolute -bottom-40 -left-40 w-[350px] h-[400px] hexagon hexagon-gradient opacity-5" />
          <div className="absolute top-1/3 left-1/4 w-[200px] h-[230px] hexagon hexagon-gradient opacity-5" />
          <div className="absolute bottom-1/4 right-1/3 w-[150px] h-[170px] hexagon hexagon-gradient opacity-5" />

          {/* Floating small hexagons */}
          <div className="absolute top-20 left-10 w-12 h-14 hexagon hexagon-gradient opacity-20 animate-pulse" style={{animationDelay: '0s'}} />
          <div className="absolute top-40 right-20 w-8 h-9 hexagon hexagon-gradient opacity-15 animate-pulse" style={{animationDelay: '0.5s'}} />
          <div className="absolute bottom-20 left-20 w-10 h-12 hexagon hexagon-gradient opacity-15 animate-pulse" style={{animationDelay: '1s'}} />
          <div className="absolute bottom-40 right-10 w-6 h-7 hexagon hexagon-gradient opacity-10 animate-pulse" style={{animationDelay: '1.5s'}} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            {/* Logo + Brand */}
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-14 h-16 flex-none hexagon hexagon-gradient flex items-center justify-center">
                <div className="w-5 h-6 hexagon" style={{backgroundColor: 'white', opacity: 0.92}} />
              </div>
              <div>
                <h1 className="text-page-title font-heading font-extrabold text-ink">Beehive</h1>
                <p className="text-body-xs font-extrabold text-muted uppercase tracking-wider mt-[-2px]">Volunteer Club OS</p>
              </div>
            </div>

            {/* Headline */}
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-ink tracking-tight leading-tight mb-6">
              Run your volunteer club without the{" "}
              <span className="text-honey-deep">spreadsheet chaos</span>
            </h2>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
              Hours tracking, carpool coordination, event signups, and a roster your officers
              actually keep up to date — all in one hive.
            </p>

            {/* CTA Buttons - Dynamic based on auth state */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              {isLoading ? (
                <>
                  <button className="btn-primary px-8 py-3 text-base w-full sm:w-auto disabled" disabled>
                    Loading…
                  </button>
                  <button className="btn-secondary px-8 py-3 text-base w-full sm:w-auto disabled" disabled>
                    Loading…
                  </button>
                </>
              ) : isAuthenticated ? (
                hasMemberships ? (
                  <>
                    <Link
                      href={`/dashboard/${memberships[0].organizationId}`}
                      className="btn-primary px-8 py-3 text-base w-full sm:w-auto"
                    >
                      Go to dashboard →
                    </Link>
                    <Link
                      href="/onboarding"
                      className="btn-secondary px-8 py-3 text-base w-full sm:w-auto"
                    >
                      Manage clubs
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/onboarding"
                      className="btn-primary px-8 py-3 text-base w-full sm:w-auto"
                    >
                      Create or join a club →
                    </Link>
                    <Link
                      href="/signin"
                      className="btn-secondary px-8 py-3 text-base w-full sm:w-auto"
                    >
                      Switch account
                    </Link>
                  </>
                )
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="btn-primary px-8 py-3 text-base w-full sm:w-auto"
                  >
                    Start your club free →
                  </Link>
                  <Link
                    href="/signin"
                    className="btn-secondary px-8 py-3 text-base w-full sm:w-auto"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>

            {/* Trust indicators / stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-stat-value font-heading font-extrabold text-ink">500+</div>
                <div className="text-stat-label text-faint">Clubs onboarded</div>
              </div>
              <div className="text-center">
                <div className="text-stat-value font-heading font-extrabold text-ink">120K+</div>
                <div className="text-stat-label text-faint">Hours logged</div>
              </div>
              <div className="text-center">
                <div className="text-stat-value font-heading font-extrabold text-ink">98%</div>
                <div className="text-stat-label text-faint">Officer satisfaction</div>
              </div>
              <div className="text-center">
                <div className="text-stat-value font-heading font-extrabold text-ink">Zero</div>
                <div className="text-stat-label text-faint">Spreadsheets needed</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Benefits / Features Section */}
      <section className="py-16 sm:py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h3 className="text-page-title-lg font-heading font-extrabold text-ink mb-4">
              Everything your club needs to buzz
            </h3>
            <p className="text-body-base text-muted leading-relaxed">
              Built for student officers who have better things to do than manage spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1: Hours Tracking */}
            <article className="card p-6 lg:p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="w-14 h-14 hexagon hexagon-gradient flex items-center justify-center mb-5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-2">Auto hour tracking</h4>
              <p className="text-body-sm text-muted leading-relaxed">
                Members check in via QR or GPS. Hours log instantly — no paper sheets,
                no manual entry, no "I forgot to sign in" excuses.
              </p>
            </article>

            {/* Feature 2: Carpool */}
            <article className="card p-6 lg:p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="w-14 h-14 hexagon hexagon-gradient flex items-center justify-center mb-5" style={{background: 'linear-gradient(140deg, #E8734A, #C0453B)'}}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <path d="M17 18V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v13" />
                  <circle cx="7" cy="18" r="2" />
                  <circle cx="17" cy="18" r="2" />
                </svg>
              </div>
              <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-2">Carpool coordination</h4>
              <p className="text-body-sm text-muted leading-relaxed">
                Drivers post seats, riders claim spots. Real-time matching with
                automatic reminders so nobody gets left behind.
              </p>
            </article>

            {/* Feature 3: Events */}
            <article className="card p-6 lg:p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="w-14 h-14 hexagon hexagon-gradient flex items-center justify-center mb-5" style={{background: 'linear-gradient(140deg, #7A8FB8, #4A6FA5)'}}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-2">Event signups & RSVPs</h4>
              <p className="text-body-sm text-muted leading-relaxed">
                Create shifts in seconds. Members RSVP with one tap. Waitlists,
                caps, and reminders handled automatically.
              </p>
            </article>

            {/* Feature 4: Roster */}
            <article className="card p-6 lg:p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="w-14 h-14 hexagon hexagon-gradient flex items-center justify-center mb-5" style={{background: 'linear-gradient(140deg, #5FAE77, #3F7A55)'}}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-2">Live roster & roles</h4>
              <p className="text-body-sm text-muted leading-relaxed">
                Officer titles, grade levels, join dates — all synced. Bulk invite
                via CSV. Role changes take one click, not a constitutional amendment.
              </p>
            </article>

            {/* Feature 5: Announcements */}
            <article className="card p-6 lg:p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="w-14 h-14 hexagon hexagon-gradient flex items-center justify-center mb-5" style={{background: 'linear-gradient(140deg, #C77DA8, #A05C7A)'}}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
              </div>
              <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-2">Announcements that reach everyone</h4>
              <p className="text-body-sm text-muted leading-relaxed">
                Post once, notify all channels — in-app, email, push. Target by
                role, grade, or custom groups. No more "I didn't see that message."
              </p>
            </article>

            {/* Feature 6: Officer Handoff */}
            <article className="card p-6 lg:p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="w-14 h-14 hexagon hexagon-gradient flex items-center justify-center mb-5" style={{background: 'linear-gradient(140deg, #B07308, #8A5706)'}}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <path d="M12 2v2" />
                  <path d="M17 7h-5" />
                  <path d="M7 17h5" />
                  <path d="M12 22v-2" />
                  <path d="M17 7l-5 5 5 5" />
                  <path d="M7 17l5-5-5-5" />
                </svg>
              </div>
              <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-2">Officer handoff made painless</h4>
              <p className="text-body-sm text-muted leading-relaxed">
                Outgoing officers leave a structured summary — contacts, docs,
                traditions, passwords. New board hits the ground running.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* How it works / User journey */}
      <section className="py-16 sm:py-24 lg:py-32 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h3 className="text-page-title-lg font-heading font-extrabold text-ink mb-4">
              From chaos to colony in three steps
            </h3>
            <p className="text-body-base text-muted leading-relaxed">
              Set up your club in minutes, not meetings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="relative text-center">
              <div className="absolute left-1/2 top-10 -translate-x-1/2 w-10 h-10 hexagon hexagon-gradient flex items-center justify-center text-white font-heading font-extrabold text-2xl z-10">
                1
              </div>
              <div className="card p-6 lg:p-8 pt-16 relative">
                <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-3">Create your hive</h4>
                <p className="text-body-sm text-muted leading-relaxed">
                  Sign up with Google or Microsoft. Name your club, pick your
                  school, and invite your officer board. Done in 60 seconds.
                </p>
              </div>
              <div className="hidden md:block absolute left-1/2 top-[102px] w-[calc(50%+4rem)] h-0.5 bg-line -translate-x-[2px]" />
            </div>

            {/* Step 2 */}
            <div className="relative text-center">
              <div className="absolute left-1/2 top-10 -translate-x-1/2 w-10 h-10 hexagon hexagon-gradient flex items-center justify-center text-white font-heading font-extrabold text-2xl z-10">
                2
              </div>
              <div className="card p-6 lg:p-8 pt-16 relative">
                <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-3">Add your first shift</h4>
                <p className="text-body-sm text-muted leading-relaxed">
                  Create a recurring event — food bank, tutoring, cleanup. Set
                  time, location, driver seats, and max volunteers. Publish.
                </p>
              </div>
              <div className="hidden md:block absolute left-[calc(50%-4rem)] top-[102px] w-[calc(50%+4rem)] h-0.5 bg-line" />
            </div>

            {/* Step 3 */}
            <div className="relative text-center">
              <div className="absolute left-1/2 top-10 -translate-x-1/2 w-10 h-10 hexagon hexagon-gradient flex items-center justify-center text-white font-heading font-extrabold text-2xl z-10">
                3
              </div>
              <div className="card p-6 lg:p-8 pt-16 relative">
                <h4 className="text-card-title-lg font-heading font-extrabold text-ink mb-3">Watch it run itself</h4>
                <p className="text-body-sm text-muted leading-relaxed">
                  Members RSVP, check in, log hours. You see live attendance,
                  auto-generated reports, and a roster that's always current.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof / testimonials */}
      <section className="py-16 sm:py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h3 className="text-page-title-lg font-heading font-extrabold text-ink mb-4">
              Trusted by officers at schools like yours
            </h3>
            <p className="text-body-base text-muted leading-relaxed">
              Real feedback from real club leaders who ditched the spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <article className="card p-6 lg:p-8">
              <div className="flex gap-1 mb-4">
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              </div>
              <p className="text-body-sm text-ink leading-relaxed mb-5">
                "We used to lose 3 hours every week just chasing sign-in sheets.
                Beehive cut that to zero. Our officers actually have time to
                lead now."
              </p>
              <div className="flex items-center gap-3">
                <div className="avatar avatar-sm" style={{backgroundColor: '#E9950C'}}>MK</div>
                <div>
                  <div className="font-heading font-extrabold text-body-sm text-ink">Maya Chen</div>
                  <div className="text-body-xs text-muted">Key Club President, Lincoln High</div>
                </div>
              </div>
            </article>

            {/* Testimonial 2 */}
            <article className="card p-6 lg:p-8">
              <div className="flex gap-1 mb-4">
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              </div>
              <p className="text-body-sm text-ink leading-relaxed mb-5">
                "The carpool feature alone saved us so much headache. Parents
                stopped emailing me 'who's driving?' — the app just handles it."
              </p>
              <div className="flex items-center gap-3">
                <div className="avatar avatar-sm" style={{backgroundColor: '#C0453B'}}>SR</div>
                <div>
                  <div className="font-heading font-extrabold text-body-sm text-ink">Sofia Reyes</div>
                  <div className="text-body-xs text-muted">Red Cross Club VP, Riverside Academy</div>
                </div>
              </div>
            </article>

            {/* Testimonial 3 */}
            <article className="card p-6 lg:p-8">
              <div className="flex gap-1 mb-4">
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <svg className="w-5 h-5 text-amber" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              </div>
              <p className="text-body-sm text-ink leading-relaxed mb-5">
                "Officer handoff used to be a panic spiral. Now the outgoing
                team fills out the summary, and the new board has everything
                day one."
              </p>
              <div className="flex items-center gap-3">
                <div className="avatar avatar-sm" style={{backgroundColor: '#7A8FB8'}}>AK</div>
                <div>
                  <div className="font-heading font-extrabold text-body-sm text-ink">Aisha Khan</div>
                  <div className="text-body-xs text-muted">Interact Club Secretary, Metro Prep</div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 -right-40 w-[500px] h-[580px] hexagon hexagon-gradient opacity-10" />
          <div className="absolute -bottom-40 -left-40 w-[350px] h-[400px] hexagon hexagon-gradient opacity-5" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <h3 className="text-page-title-lg sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mb-6">
            Ready to ditch the spreadsheets?
          </h3>
          <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-10 leading-relaxed">
            Join 500+ clubs already running on Beehive. Free to start, no credit
            card required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="bg-white text-honey-deep font-extrabold px-8 py-3 text-base rounded-[11px] w-full sm:w-auto hover:bg-cream transition-colors"
            >
              Create your club free →
            </Link>
            <Link
              href="/signin"
              className="border-2 border-white text-white font-extrabold px-8 py-3 text-base rounded-[11px] w-full sm:w-auto hover:bg-white/10 transition-colors"
            >
              Already have a hive? Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-12 flex-none hexagon hexagon-gradient flex items-center justify-center">
                <div className="w-4 h-5 hexagon" style={{backgroundColor: 'white', opacity: 0.92}} />
              </div>
              <div>
                <div className="font-heading font-extrabold text-white text-lg">Beehive</div>
                <div className="text-body-xs text-faint uppercase tracking-wider">Volunteer Club OS</div>
              </div>
            </div>

            <nav className="flex flex-wrap items-center justify-center gap-6 text-body-sm text-faint">
              <Link href="/about" className="hover:text-white transition-colors">About</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
            </nav>

            <div className="flex items-center gap-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-faint hover:text-white transition-colors" aria-label="GitHub">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-faint hover:text-white transition-colors" aria-label="Twitter">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
              </a>
            </div>
          </div>
          <p className="text-center text-body-xs text-faint mt-8">
            © 2025 Beehive. Built for volunteers, by volunteers. 🐝
          </p>
        </div>
      </footer>
    </div>
  );
}