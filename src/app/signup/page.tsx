import Link from "next/link";
import { redirect, unstable_rethrow } from "next/navigation";
import { registerUser } from "@/lib/actions/auth";
import { AuthError } from "next-auth";
import { Logo } from "@/components/Logo";

async function signUpAction(formData: FormData) {
  "use server";
  try {
    await registerUser(formData);
  } catch (error) {
    // registerUser() ends with signIn({ redirectTo: "/onboarding" }), which
    // performs its redirect by throwing a NEXT_REDIRECT control-flow error.
    // Without this, that error was caught below and treated as a failure.
    unstable_rethrow(error);
    if (error instanceof AuthError) throw error;
    const message = error instanceof Error ? error.message : "Something went wrong.";
    redirect(`/signup?error=${encodeURIComponent(message)}`);
  }
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <div className="mb-8 text-center">
        <div className="flex justify-center mb-4">
          <Logo size="lg" variant="gradient" />
        </div>
        <h1 className="mt-4 mb-1 text-page-title">Create your Beehive account</h1>
      </div>

      <div className="bg-white rounded-[22px] p-8 border border-hive-line" style={{ boxShadow: "0 0 0 1px rgba(42,38,32,0.05), 0 4px 20px rgba(42,38,32,0.1)" }}>
      {error && (
        <p className="mb-4 rounded bg-hive-status-danger-bg px-3 py-2 text-body-sm text-hive-status-danger text-center">
          {error}
        </p>
      )}

      <form action={signUpAction} className="flex flex-col gap-4">
        <input
          name="name"
          placeholder="Full name"
          required
          className="input"
          autoComplete="name"
        />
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
          placeholder="Password (min 8 characters)"
          required
          minLength={8}
          className="input"
          autoComplete="new-password"
        />
        <button
          type="submit"
          className="btn-primary py-3.5 text-[15px]"
        >
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-body-sm text-hive-text-secondary">
        Already have an account?{" "}
        <Link href="/signin" className="font-bold text-hive-accent-deep hover:underline">
          Sign in
        </Link>
      </p>
      </div>
    </div>
  );
}
