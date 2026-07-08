# Beehive

Officer/board tool for running a volunteer club: hours tracking, carpool
coordination, event management + discovery, attendance check-in, and a
member roster with role-based permissions.

## Stack

Next.js (App Router, TypeScript, Tailwind) with Prisma 7 + PostgreSQL (via
the `@prisma/adapter-pg` driver adapter) and Auth.js (NextAuth v5) for auth.
Everything — frontend and backend — lives in this one Next.js app; there's
no separate API server.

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

## How it works

- Sign up, then either **create a club** (you become President) or **join
  one** with an invite code (found on the club's Overview page, visible to
  all members).
- Officers (any role except plain Member) can create events, check in
  attendance, approve/reject submitted hours, and assign carpools.
- President/Vice President can additionally change member roles and edit
  officer-only notes on the roster.
- Members RSVP to events, log their own hours (tied to an event or
  standalone), and flag whether they have a car and how many seats they can
  offer — officers use that to assign carpools per event.

## What's not built yet

This covers the MVP feature set from the spec doc. Not yet implemented:
officer transition/handoff mode, announcements/reminders, dues/fundraising
tracking, district/multi-club rollup views, and any gamification/leaderboard
option. The schema and permission model were built with these in mind, so
none of them require a data model rework — just new pages and actions.

## A known limitation from where this was built

This project was scaffolded and coded in a sandboxed environment without
network access to Prisma's binary CDN, so `prisma generate` couldn't run
there and the generated Prisma client types aren't present in this copy.
That's why some files may show TypeScript errors around implicit `any`
types or missing `MemberRole` exports if you inspect them before running
`npm install` / `npx prisma generate` locally — those all resolve once the
Prisma client is generated on your machine, which happens as a normal part
of `npm install`. One real bug (a TypeScript provider-array typing issue in
`src/auth.ts`) was caught and fixed before handoff.
