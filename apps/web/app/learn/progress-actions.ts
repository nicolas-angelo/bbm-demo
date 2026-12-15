"use server";

import { learningSlug } from "@repo/shared/learn";
import { revalidatePath } from "next/cache";

import { BackendError, backendRequest } from "@/lib/backend";
import { navigation } from "@/lib/navigation";

type LessonProgressResult = { completed: boolean } | { error: string };

export async function updateLessonProgress(courseSlug: string, lessonSlug: string, complete: boolean): Promise<LessonProgressResult> {
  if (!learningSlug.safeParse(courseSlug).success || !learningSlug.safeParse(lessonSlug).success) {
    return { error: "Lesson not found." };
  }

  try {
    const progress = await backendRequest<{ completed: boolean }>(
      `/courses/${courseSlug}/modules/${lessonSlug}/progress`,
      { method: "PUT", body: complete ? { completed: true } : {} },
      "course progress",
    );
    revalidatePath(navigation.myCourses.href);
    revalidatePath(navigation.dashboard.href);
    return progress;
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    throw error;
  }
}
