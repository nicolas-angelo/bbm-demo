"use server";

import { learningSlug } from "@repo/shared/learn";
import { interviewPlacement, type InterviewPlacement } from "@repo/shared/tracks";
import { revalidatePath } from "next/cache";

import { BackendError, backendRequest } from "@/lib/backend";
import { requireAdmin } from "@/lib/require-admin";

export async function saveInterviewPlacement(slug: string, input: InterviewPlacement): Promise<{ error?: string }> {
  await requireAdmin();
  const placement = interviewPlacement.safeParse(input);
  if (!learningSlug.safeParse(slug).success || !placement.success) return { error: "Choose valid categories and a recommendation audience." };

  try {
    await backendRequest(`/admin/interviews/${slug}/placement`, {
      method: "PUT",
      body: placement.data,
    }, "interview placement");
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    throw error;
  }

  revalidatePath("/admin/interviews");
  revalidatePath("/interviews");
  revalidatePath("/");
  return {};
}
