import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/onboarding");

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-semibold">Beehive</h1>
      <p className="mt-3 text-neutral-500">
        Run your volunteer club without the spreadsheets and group-chat chaos.
        Hours tracking, carpool coordination, events, and a roster your
        officers actually keep up to date.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/signup" className="rounded bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-700">
          Get started
        </Link>
        <Link href="/signin" className="rounded border border-neutral-300 px-4 py-2 hover:bg-neutral-50">
          Sign in
        </Link>
      </div>
    </div>
  );
}
