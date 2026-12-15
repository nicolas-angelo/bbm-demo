import "server-only";

import type { Course, CourseSummary } from "@repo/shared/learn";
import { notFound } from "next/navigation";
import { cache } from "react";

import { BackendError, backendRequest } from "@/lib/backend";

export const listCourses = cache(() => backendRequest<CourseSummary[]>("/courses", {}, "the course library"));

export const getCourse = cache(async (slug: string) => {
  try {
    return await backendRequest<Course>(`/courses/${encodeURIComponent(slug)}`, {}, "the course library");
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) return null;
    throw error;
  }
});

export type LessonParams = { params: Promise<{ slug: string; moduleSlug: string }> };

export async function getLesson(params: LessonParams["params"]) {
  const { slug, moduleSlug } = await params;
  const course = await getCourse(slug);
  const index = course?.modules.findIndex((module) => module.slug === moduleSlug) ?? -1;
  if (!course || index < 0) notFound();
  return { course, lesson: course.modules[index], index };
}
