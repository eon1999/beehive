import { notFound, redirect } from "next/navigation";
import { getMembership } from "@/lib/actions/org";
import { createEvent } from "@/lib/actions/events";
import { isOfficer } from "@/lib/permissions";

export default async function NewEventPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();
  if (!isOfficer(membership.role)) redirect(`/dashboard/${orgId}/events`);

  async function action(formData: FormData) {
    "use server";
    await createEvent(orgId, formData);
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 text-xl font-semibold">New event</h1>
      <form action={action} className="flex flex-col gap-3">
        <input
          name="title"
          placeholder="Title"
          required
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <input
          name="location"
          placeholder="Location"
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <textarea
          name="description"
          placeholder="Description"
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <label className="text-sm text-neutral-500">
          Start date/time
          <input
            name="startsAt"
            type="datetime-local"
            required
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          />
        </label>
        <input
          name="capacity"
          type="number"
          min={1}
          placeholder="Capacity (optional)"
          className="rounded border border-neutral-300 px-3 py-2"
        />
        <button className="rounded bg-neutral-900 px-3 py-2 text-white hover:bg-neutral-700">
          Create event
        </button>
      </form>
    </div>
  );
}
