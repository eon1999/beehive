# Beehive — Developer Reference

## Project Overview
Officer/board-facing PWA for volunteer clubs. Next.js 15 + React 19 + Prisma + NextAuth v5 + Tailwind v4.

## Quick Start
```bash
cd beehive-app
npm install
npx prisma generate
npm run dev
```

## Architecture
- **Single-club instances** (not multi-tenant)
- **PWA** — installable, offline-capable
- **Server Actions** for all mutations
- **Role-based permissions**: PRESIDENT, VICE_PRESIDENT, SECRETARY, TREASURER, OFFICER, MEMBER

## Key Files
- `src/auth.ts` — NextAuth v5 config with credentials + OAuth
- `src/lib/prisma.ts` — Prisma client with pg adapter
- `src/lib/permissions.ts` — `isOfficer()`, `canManageRoles()`, `ROLE_LABELS`
- `src/lib/actions/` — Server actions grouped by domain

## Testing
```bash
npx vitest run          # Unit tests
npx playwright test     # E2E tests (requires dev server)
```

## Build & Deploy
```bash
npm run build           # Production build (webpack due to PWA)
npm run dev             # Development server with Turbopack
npm run lint            # ESLint
```

## Environment Variables Required
```env
DATABASE_URL=postgresql://...
AUTH_SECRET=...
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
AUTH_MICROSOFT_ID=...
AUTH_MICROSOFT_SECRET=...
NEXT_PUBLIC_APP_URL=https://...
```

## Common Patterns

### Server Action with Auth Check
```typescript
"use server";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function myAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  // ...
}
```

### Dashboard Page with Membership
```typescript
export default async function Page({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();
  // ...
}
```

## Project Structure
```
src/
├── app/
│   ├── api/auth/[...nextauth]/route.ts
│   ├── dashboard/[orgId]/
│   │   ├── layout.tsx          # Nav with officer-only "Handoff" link
│   │   ├── page.tsx            # Overview
│   │   ├── events/             # List, create, detail (RSVP, check-in, carpool)
│   │   ├── hours/              # Log, approve/reject, CSV export
│   │   ├── roster/             # Role/notes management
│   │   └── handoff/            # Officer handoff summary view
│   ├── onboarding/page.tsx
│   ├── signin/page.tsx
│   └── signup/page.tsx
├── lib/
│   ├── actions/                # Server actions by domain
│   │   ├── auth.ts
│   │   ├── carpool.ts
│   │   ├── events.ts
│   │   ├── handoff.ts
│   │   ├── hours.ts
│   │   ├── org.ts
│   │   └── roster.ts
│   ├── permissions.ts          # isOfficer, canManageRoles, ROLE_LABELS
│   ├── prisma.ts               # Prisma client singleton
│   └── utils/csv.ts            # toCSV helper
├── auth.ts                     # NextAuth full config
├── auth.config.ts              # NextAuth edge-safe config
└── middleware.ts               # Auth protection
```