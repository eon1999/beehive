# Beehive

Officer/board tool for running a volunteer club: hours tracking, carpool
coordination, event management + discovery, attendance check-in, and a
member roster with role-based permissions.

## Stack

Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4) with Prisma 7 +
PostgreSQL (via the `@prisma/adapter-pg` driver adapter) and Auth.js (NextAuth v5)
for auth. Everything — frontend and backend — lives in this one Next.js app;
there's no separate API server.

Prisma 7 changed how the database connection is configured compared to
older tutorials/docs you might find: the connection string no longer lives
in `prisma/schema.prisma`, it lives in `prisma.config.ts` (read by the CLI
for `db push`/`migrate`/`generate`) and is read directly via
`process.env.DATABASE_URL` in `src/lib/prisma.ts` (used by the running app).
`PrismaClient` is also constructed with an explicit adapter now — there's no
built-in query engine to fall back to.

## Local setup

1. **Install dependencies**

   ```
   npm install
   ```

2. **Get a Postgres database.** Easiest options: [Neon](https://neon.tech)
   or [Supabase](https://supabase.com) both have a free tier and give you a
   connection string in under a minute. Or run Postgres locally / in Docker
   if you'd rather.

3. **Configure environment variables.** Copy `.env.example` to `.env` and
   fill in:
   - `DATABASE_URL` — your Postgres connection string
   - `AUTH_SECRET` — generate one with `npx auth secret`
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — optional, only needed if you
     want Google sign-in. The app runs fine with just email/password without
     these.
   - `AUTH_MICROSOFT_ID` / `AUTH_MICROSOFT_SECRET` — optional, for Microsoft
     OAuth (school accounts)
   - `NEXT_PUBLIC_APP_URL` — your app's public URL (e.g., `http://localhost:3000`)

4. **Push the schema to your database and generate the Prisma client**

   ```
   npx prisma db push
   npx prisma generate
   ```

   (`npm install` also triggers `prisma generate` automatically via its
   postinstall hook, but running it explicitly after any schema change is
   good habit.)

5. **Run the dev server**

   ```
   npm run dev
   ```

   Visit `http://localhost:3000`.

## Features (MVP — all implemented ✅)

- **Hours Tracking** — Members log hours against events; officers approve/verify. Per-member running totals. CSV export for members ("Download my hours") and officers ("Export all hours").
- **Carpool Coordination** — Members flag vehicle availability and seat count. Officers assign carpools per event; see who still needs a ride.
- **Event Management** — Create events with date, location, capacity, description. Members RSVP; officers see headcount and no-shows.
- **Event Discovery** — Members browse/filter upcoming events by date, type, location.
- **Attendance / Check-in** — Officers mark who showed up; feeds directly into hours tracking.
- **Member Roster** — Central directory with contact info, role, and officer-only notes.
- **Roles & Permissions** — President, VP, Secretary, Treasurer, Officer, Member. President/VP can promote/demote officers and edit officer notes.
- **Officer Handoff View** — Read-only summary for incoming officers: past year's events, top volunteers, reliable drivers, frequent no-shows, officer notes.
- **PWA** — Installable, offline-capable. Manifest, service worker, Apple/iOS meta tags.

## How it works

- Sign up, then either **create a club** (you become President) or **join one** with an invite code (found on the club's Overview page, visible to all members).
- Officers (any role except plain Member) can create events, check in attendance, approve/reject submitted hours, and assign carpools.
- President/Vice President can additionally change member roles and edit officer-only notes on the roster.
- Members RSVP to events, log their own hours (tied to an event or standalone), and flag whether they have a car and how many seats they can offer — officers use that to assign carpools per event.

## Testing

```bash
# Unit tests (Vitest)
npm run test

# E2E tests (Playwright) — requires dev server running
npx playwright test
```

- Unit tests: `src/**/*.test.ts` (17 tests passing)
- E2E tests: `e2e/app.spec.ts` (6 tests on desktop + mobile)

## CI/CD

GitHub Actions workflows in `.github/workflows/`:
- `ci.yml` — lint, typecheck, unit tests, E2E tests, build
- `deploy.yml` — deploy to Vercel staging on push to main

## Project Status

**MVP Complete ✅** — All 13 tasks from spec implemented and tested.
- Unit tests: 17 passing (Vitest)
- E2E tests: 6 passing on desktop + mobile (Playwright)
- Build: Successful
- Ready for pilot deployment