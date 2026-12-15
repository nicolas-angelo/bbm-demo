import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LessonNotesForm } from "@/components/learn/course-authoring";
import { PageIntro } from "@/components/learning-views";
import { Skeleton } from "@/components/ui/skeleton";
import { getCourse } from "@/lib/courses";

export const metadata: Metadata = { title: "Edit lesson notes" };

type Props = { params: Promise<{ slug: string; moduleSlug: string }> };

async function NotesEditor({ params }: Props) {
  const { slug, moduleSlug } = await params;
  const course = await getCourse(slug);
  const lesson = course?.modules.find((item) => item.slug === moduleSlug);
  if (!course?.canEdit || !lesson) notFound();

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-6 p-4 wrap-anywhere sm:p-8">
      <PageIntro title="Edit lesson notes" description={lesson.title} />
      <LessonNotesForm courseSlug={course.slug} moduleSlug={lesson.slug} body={lesson.body} />
    </div>
  );
}

export default function EditLessonNotesPage(props: Props) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full max-w-2xl" role="status"><span className="sr-only">Loading lesson notes</span></Skeleton>}>
      <NotesEditor {...props} />
    </Suspense>
  );
}
