import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LessonNotesForm } from "@/components/learn/course-authoring";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAdminLinks, getAdminCourse } from "@/lib/admin-courses";

type Props = { params: Promise<{ slug: string; moduleSlug: string }> };

async function ModuleNotes({ params }: Props) {
  const { slug, moduleSlug } = await params;
  const [course, { coursesHref }] = await Promise.all([getAdminCourse(slug), courseAdminLinks()]);
  const lesson = course.modules.find(lesson => lesson.slug === moduleSlug);
  if (!lesson) notFound();
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit lesson notes</h1>
        <p className="text-sm text-muted-foreground">{lesson.title}</p>
      </div>
      <LessonNotesForm courseSlug={course.slug} moduleSlug={lesson.slug} body={lesson.body} back={`${coursesHref}/${course.slug}`} />
    </div>
  );
}

export default function AdminModuleNotes(props: Props) {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading lesson notes" />}><ModuleNotes {...props} /></Suspense>;
}
