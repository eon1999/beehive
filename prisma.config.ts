import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7 moved connection config out of schema.prisma and into this file.
// `env()` from "prisma/config" fails hard the moment DATABASE_URL isn't
// resolvable — including during `prisma generate`, which doesn't actually
// need a live database. Using process.env directly instead means
// `npm install` (which runs `prisma generate` via postinstall) still works
// before you've set up a real database; only `db push`/`migrate` — which
// truly do need a connection — will fail without a valid DATABASE_URL.
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
  migrations: {
    path: "prisma/migrations",
  },
});
