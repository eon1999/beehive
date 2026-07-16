import Link from "next/link";
import { redirect, unstable_rethrow } from "next/navigation";
import { registerUser } from "@/lib/actions/auth";
import { AuthError } from "next-auth";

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
      <h1 className="mb-1 text-2xl font-semibold">Create your Beehive account</h1>
      <p className="mb-6 text-sm text-neutral-500">
        Already have one?{" "}
        <Link href="/signin" className="underline">
          Sign in
        </Link>
      </p>

      {error && (
        <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <form action={signUpAction} className="flex flex-col gap-3">
        <input
          name="name"
          placeholder="Full name"
          required
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 8 characters)"
          required
          minLength={8}
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <button
          type="submit"
          className="rounded bg-neutral-900 px-3 py-2 text-white hover:bg-neutral-700"
        >
          Create account
        </button>
      </form>
    </div>
  );
}
