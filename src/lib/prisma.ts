import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Prisma 7 removed its built-in query engine in favor of driver adapters —
// PrismaClient must be constructed with one explicitly, there's no fallback.
// We create a single pg Pool and cache both it and the client on `globalThis`
// so Next.js's dev-mode hot reload doesn't spin up a new connection pool on
// every file save.
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

const pool =
  globalForPrisma.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    // This pool is cached on globalThis and survives Next.js dev-mode hot
    // reloads, so it can sit idle for long stretches. Without TCP keepalive,
    // an idle connection can go silently dead behind NAT/a firewall; the
    // next query then hangs until Supabase's pooler times out server-side
    // (surfaces as an EAUTHTIMEOUT/08006 FATAL error).
    keepAlive: true,
  });

const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.pgPool = pool;
}
