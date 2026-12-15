import "server-only";

import { notFound } from "next/navigation";

import { getCourse } from "@/lib/courses";

export type LessonParams = { params: Promise<{ slug: string; moduleSlug: string }> };

export async function getLesson(params: LessonParams["params"]) {
  const { slug, moduleSlug } = await params;
  const course = await getCourse(slug);
  const index = course?.modules.findIndex((module) => module.slug === moduleSlug) ?? -1;
  if (!course || index < 0) notFound();
  return { course, lesson: course.modules[index], index };
}
