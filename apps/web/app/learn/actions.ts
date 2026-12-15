"use server";

import { learningSlug, lessonNotes, newCourse, newCourseModule } from "@repo/shared/learn";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { BackendError, backendRequest } from "@/lib/backend";
import { validateLessonNotes } from "@/lib/lesson-notes";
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

function notesField(form: FormData) {
  const notes = form.get("body");
  return typeof notes === "string" ? notes : "";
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
  const notes = notesField(form);
  const parsed = newCourseModule.safeParse({
    title: readField(form, "title"),
    description: readField(form, "description"),
    body: notes,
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
  const notesError = validateLessonNotes(notes);
  if (notesError) return { error: notesError };

  const coursePath = `/learn/${encodeURIComponent(courseSlug)}`;
  let result: { slug: string };
  try {
    result = await backendRequest(`/courses/${encodeURIComponent(courseSlug)}/modules`, { method: "POST", body: parsed.data }, "the course library");
  } catch (error) {
    return message(error);
  }

  revalidatePath(navigation.catalog.href);
  revalidatePath(coursePath, "layout");
  redirect(`${coursePath}/${encodeURIComponent(result.slug)}`);
}

export async function saveModuleNotes(courseSlug: string, moduleSlug: string, _: CourseActionState, form: FormData): Promise<CourseActionState> {
  if (!learningSlug.safeParse(courseSlug).success || !learningSlug.safeParse(moduleSlug).success) {
    return { error: "Module not found." };
  }
  const notes = lessonNotes.safeParse(notesField(form));
  if (!notes.success) return { error: "Lesson notes must be 20,000 characters or fewer." };
  const notesError = validateLessonNotes(notes.data);
  if (notesError) return { error: notesError };

  try {
    await backendRequest(`/courses/${courseSlug}/modules/${moduleSlug}/notes`, { method: "PUT", body: { body: notes.data } }, "the course library");
  } catch (error) {
    return message(error);
  }

  const modulePath = `/learn/${courseSlug}/${moduleSlug}`;
  revalidatePath(modulePath);
  revalidatePath(`${modulePath}/details`);
  revalidatePath(`${modulePath}/notes`);
  redirect(modulePath);
}
