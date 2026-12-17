"use server";

import { optionFields, optionGroup, optionKey, type OptionFields, type OptionGroup } from "@repo/shared/tracks";
import { revalidatePath } from "next/cache";

import { BackendError, backendRequest } from "@/lib/backend";
import { requireAdmin } from "@/lib/require-admin";

export async function saveOnboardingOption(group: OptionGroup, id: string | null, fields: OptionFields): Promise<{ error?: string }> {
  await requireAdmin();
  const input = optionFields.safeParse(fields);
  if (!input.success || !optionGroup.safeParse(group).success || (id !== null && !optionKey.safeParse(id).success)) {
    return { error: "Enter a name between 1 and 80 characters." };
  }

  const collection = `/admin/tracks/options/${group}`;
  try {
    await backendRequest(id === null ? collection : `${collection}/${id}`, {
      method: id === null ? "POST" : "PUT",
      body: input.data,
    }, "onboarding options");
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    throw error;
  }

  revalidatePath("/admin/tracks");
  revalidatePath("/onboarding");
  return {};
}
