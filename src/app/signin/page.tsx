import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { Logo } from "@/components/Logo";

async function signInAction(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/onboarding",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/signin?error=1");
    }
    throw error;
  }
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-hive-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo size="lg" variant="gradient" />
        </div>

        <div className="bg-white rounded-[22px] p-8 border border-hive-line" style={{ boxShadow: "0 0 0 1px rgba(42,38,32,0.05), 0 4px 20px rgba(42,38,32,0.1)" }}>
          <h1 className="text-page-title text-center mb-2">Welcome back</h1>
          <p className="text-body-sm text-hive-text-secondary text-center mb-8">
            Sign in to your Beehive account
          </p>

          {error && (
            <p className="mb-6 p-3 rounded-lg bg-hive-status-danger-bg text-hive-status-danger text-body-sm text-center">
              Incorrect email or password.
            </p>
          )}

          <form action={signInAction} className="flex flex-col gap-4">
            <input
              name="email"
              type="email"
              placeholder="Email"
              required
              className="input"
              autoComplete="email"
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              required
              className="input"
              autoComplete="current-password"
            />
            <button
              type="submit"
              className="btn-primary py-3.5 text-[15px]"
            >
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-body-sm text-hive-text-secondary">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-bold text-hive-accent-deep hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
