"use server";

import { learningSlug } from "@repo/shared/learn";
import { revalidatePath } from "next/cache";

import { BackendError, backendRequest } from "@/lib/backend";
import { navigation } from "@/lib/navigation";

type LessonProgressResult = { completed: boolean } | { error: string };

export async function updateLessonProgress(courseSlug: string, lessonSlug: string, action: "status" | "start" | "complete"): Promise<LessonProgressResult> {
  if (!learningSlug.safeParse(courseSlug).success || !learningSlug.safeParse(lessonSlug).success) {
    return { error: "Lesson not found." };
  }

  try {
    const options = action === "status" ? {} : {
      method: "PUT" as const,
      body: action === "complete" ? { completed: true } : { started: true },
    };
    const progress = await backendRequest<{ completed: boolean }>(
      `/courses/${courseSlug}/modules/${lessonSlug}/progress`,
      options,
      "course progress",
    );
    if (action !== "status") {
      revalidatePath(navigation.myCourses.href);
      revalidatePath(navigation.dashboard.href);
    }
    return progress;
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    throw error;
  }
}
