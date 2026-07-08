import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma 7 + Turbopack: keep @prisma/client and pg out of the bundle and
  // load them from node_modules at runtime instead. Without this, Turbopack
  // tries to bundle Prisma's generated client and loses track of its
  // internal runtime, producing "Cannot find module '.prisma/client/default'".
  serverExternalPackages: ["@prisma/client", "pg"],
};

export default nextConfig;
