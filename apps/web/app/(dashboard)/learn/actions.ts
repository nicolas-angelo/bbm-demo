"use server";

import { newCourse, newCourseModule } from "@repo/shared/learn";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { BackendError, backendRequest } from "@/lib/backend";
import { navigation } from "@/lib/navigation";

export type CourseActionState = { error?: string };

function readField(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function message(error: unknown) {
  if (error instanceof BackendError) return { error: error.message };
  throw error;
}

export async function createCourse(_: CourseActionState, form: FormData): Promise<CourseActionState> {
  const course = newCourse.safeParse({
    title: readField(form, "title"),
    description: readField(form, "description"),
    category: readField(form, "category") || undefined,
  });
  if (!course.success) return { error: "Enter a title and description for your course." };

  let result: { slug: string };
  try {
    result = await backendRequest("/courses", { method: "POST", body: course.data }, "the course library");
  } catch (error) {
    return message(error);
  }

  revalidatePath(navigation.catalog.href);
  redirect(`/learn/${encodeURIComponent(result.slug)}`);
}

export async function createCourseModule(courseSlug: string, _: CourseActionState, form: FormData): Promise<CourseActionState> {
  const minutes = readField(form, "durationMinutes");
  const parsed = newCourseModule.safeParse({
    title: readField(form, "title"),
    description: readField(form, "description"),
    body: readField(form, "body") || undefined,
    durationMinutes: minutes ? Number(minutes) : undefined,
    video: {
      type: readField(form, "videoType"),
      url: readField(form, "videoUrl"),
    },
  });
  if (!parsed.success) {
    return { error: parsed.error.issues.some((issue) => issue.path[0] === "video")
      ? "Enter a valid URL for the selected video source."
      : "Check the title, description, and module length." };
  }

  const coursePath = `/learn/${encodeURIComponent(courseSlug)}`;
  let result: { slug: string };
  try {
    result = await backendRequest(`/courses/${encodeURIComponent(courseSlug)}/modules`, { method: "POST", body: parsed.data }, "the course library");
  } catch (error) {
    return message(error);
  }

  revalidatePath(navigation.catalog.href);
  revalidatePath(coursePath);
  redirect(`${coursePath}/${encodeURIComponent(result.slug)}`);
}
