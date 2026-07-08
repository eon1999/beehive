import type { NextAuthConfig } from "next-auth";

// Edge-safe config: no Prisma adapter, no providers that touch the database
// (Credentials' authorize() runs Prisma queries, which the Node/Prisma
// engine can't do in the Edge runtime middleware uses). This is shared by
// both auth.ts (full config, used in route handlers/server components) and
// middleware.ts (route-protection only, needs to read the JWT, not hit the
// database), per Auth.js's documented pattern for Prisma + middleware.
export const authConfig: NextAuthConfig = {
  pages: { signIn: "/signin" },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
};
