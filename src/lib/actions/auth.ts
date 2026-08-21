"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";

export async function registerUser(formData: FormData) {
  const name = (formData.get("name") as string | null)?.trim() || null;
  const email = (formData.get("email") as string | null)?.toLowerCase().trim();
  const password = formData.get("password") as string | null;

  if (!email || !password || password.length < 8) {
    throw new Error("Email and a password of at least 8 characters are required.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("An account with that email already exists. Try signing in instead.");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email, passwordHash } });

  // Signs the user in and redirects to /onboarding (throws NEXT_REDIRECT
  // internally — this is the expected Auth.js v5 pattern for server actions).
  await signIn("credentials", { email, password, redirectTo: "/onboarding" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/signin" });
}
