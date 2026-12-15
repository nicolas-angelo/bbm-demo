import "server-only";

import type { Course, CourseProgress, CourseSummary } from "@repo/shared/learn";
import { cache } from "react";

import { BackendError, backendRequest } from "@/lib/backend";

export const listCourses = cache(() => backendRequest<CourseSummary[]>("/courses", {}, "the course library"));
export const listCourseProgress = cache(() => backendRequest<CourseProgress[]>("/courses/progress/summary", {}, "course progress"));

export const getCourse = cache(async (slug: string) => {
  try {
    return await backendRequest<Course>(`/courses/${encodeURIComponent(slug)}`, {}, "the course library");
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) return null;
    throw error;
  }
});
