"use server";

import { createOrganization } from "@/lib/actions/org";

export async function CreateClubAction(formData: FormData) {
  await createOrganization(formData);
}