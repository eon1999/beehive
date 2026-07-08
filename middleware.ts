import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Uses the edge-safe config only — this never touches Prisma, so it's safe
// to run in the Edge runtime. Route protection here just checks for a valid
// session JWT; the actual sign-in/sign-up logic (which does hit the
// database) lives in src/auth.ts and runs in route handlers / server
// components instead.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding"],
};
