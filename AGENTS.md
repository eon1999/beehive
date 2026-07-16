# Beehive — Agent Rules

This is a Next.js 15 project with App Router, React 19, and Tailwind CSS v4.

## Project-Specific Instructions

1. **Read `CLAUDE.md`** for complete developer reference (architecture, patterns, key files, testing, CI/CD)
2. **All mutations use Server Actions** — no API routes for data changes
3. **Server Components** for data fetching — `async` page components
4. **Role checks** via `isOfficer()` / `canManageRoles()` from `src/lib/permissions.ts`
5. **Prisma client** singleton in `src/lib/prisma.ts` — uses `@prisma/adapter-pg`

## File Conventions

- Server actions: `src/lib/actions/{domain}.ts` with `"use server"` at top
- Pages: `src/app/dashboard/[orgId]/{feature}/page.tsx`
- Shared utilities: `src/lib/utils/`

## Testing

```bash
npx vitest run          # Unit tests
npx playwright test     # E2E tests (requires dev server)
```

## Key Files

- `src/auth.ts` — NextAuth v5 config (credentials + OAuth)
- `src/lib/prisma.ts` — Prisma client with pg adapter
- `src/lib/permissions.ts` — `isOfficer()`, `canManageRoles()`, `ROLE_LABELS`
- `prisma/schema.prisma` — Complete data model
- `next.config.ts` — PWA config with @ducanh2912/next-pwa

## MVP Status

✅ Complete — 13/13 tasks done, 23 tests passing (17 unit + 6 E2E), build successful.