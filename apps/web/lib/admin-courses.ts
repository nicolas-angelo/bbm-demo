import "server-only";

import type { Course, CourseOptions, CourseSummary } from "@repo/shared/learn";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { adminOrigins, adminPath } from "@/lib/admin-routing";
import { BackendError, backendRequest } from "@/lib/backend";
import { requireAdmin } from "@/lib/require-admin";

export async function courseAdminLinks() {
  const origins = adminOrigins((await headers()).get("host"));
  return { coursesHref: `${origins?.isAdminHost ? "" : adminPath}/courses`, dashboardOrigin: origins?.dashboard ?? "" };
}

export async function listAdminCourses() {
  await requireAdmin();
  return backendRequest<CourseSummary[]>("/admin/courses", {}, "course management");
}

export async function getAdminCourseOptions() {
  await requireAdmin();
  return backendRequest<CourseOptions>("/admin/course-options", {}, "course categories and tracks");
}

export async function getAdminCourse(slug: string) {
  await requireAdmin();
  try {
    return await backendRequest<Course>(`/admin/courses/${encodeURIComponent(slug)}`, {}, "course management");
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) notFound();
    throw error;
  }
}
