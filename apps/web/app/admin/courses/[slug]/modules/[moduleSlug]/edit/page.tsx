import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LearningDetailsForm } from "@/components/learn/course-authoring";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAdminLinks, getAdminCourse } from "@/lib/admin-courses";

type Props = { params: Promise<{ slug: string; moduleSlug: string }> };

async function EditModule({ params }: Props) {
  const { slug, moduleSlug } = await params;
  const [course, { coursesHref }] = await Promise.all([getAdminCourse(slug), courseAdminLinks()]);
  const lesson = course.modules.find(entry => entry.slug === moduleSlug);
  if (!lesson) notFound();
  const { title, description } = lesson;

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Edit module</h1>
      <LearningDetailsForm courseSlug={slug} lessonSlug={moduleSlug} details={{ title, description }} back={`${coursesHref}/${slug}`} />
    </div>
  );
}

export default function AdminModuleEdit(props: Props) {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading module" />}><EditModule {...props} /></Suspense>;
}
