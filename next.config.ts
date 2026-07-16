import path from "node:path";
import { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  // Prisma 7 + Turbopack: keep @prisma/client and pg out of the bundle and
  // load them from node_modules at runtime instead. Without this, Turbopack
  // tries to bundle Prisma's generated client and loses track of its
  // internal runtime, producing "Cannot find module '.prisma/client/default'".
  serverExternalPackages: ["@prisma/client", "pg"],
  // Use webpack for PWA compatibility until @ducanh2912/next-pwa supports Turbopack
  webpack: (config) => config,
  // A stray package-lock.json one level up (outside this app) makes Next.js
  // misdetect the workspace root, which breaks Turbopack's RSC client
  // manifest resolution. Pin the root to this directory explicitly.
  turbopack: {
    root: path.join(__dirname),
  },
};

const pwaConfig = withPWA({
  dest: "public",
  register: true,
  workboxOptions: {
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
  },
  disable: process.env.NODE_ENV === "development",
});

export default pwaConfig(nextConfig);