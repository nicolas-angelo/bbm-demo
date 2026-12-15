import { ChevronUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LessonDetails } from "@/components/learn/lesson-details";
import { getLesson, type LessonParams } from "@/lib/lessons";

export const metadata: Metadata = { title: "Course module" };

async function ModuleContent({ params }: LessonParams) {
  const { course, lesson } = await getLesson(params);

  return (
    <>
      <Link
        href={`/learn/${course.slug}/${lesson.slug}/details`}
        scroll={false}
        aria-label={`Open lesson details for ${lesson.title}`}
        className="flex h-14 items-center justify-between gap-3 border-t px-4 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:hidden"
      >
        <span className="min-w-0 truncate">{lesson.title}</span>
        <ChevronUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
      <div className="mx-auto hidden w-full max-w-4xl p-8 md:block">
        <LessonDetails params={params} />
      </div>
    </>
  );
}

export default function ModulePage({ params }: LessonParams) {
  return <Suspense><ModuleContent params={params} /></Suspense>;
}
