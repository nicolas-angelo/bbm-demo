import type { Metadata } from "next";
import { Suspense } from "react";

import { LessonDetails } from "@/components/learn/lesson-details";
import { MobileLessonDrawer } from "@/components/learn/mobile-lesson-drawer";
import { getLesson, type LessonParams } from "@/lib/lessons";

export const metadata: Metadata = { title: "Course module" };

async function ModuleContent({ params }: LessonParams) {
  const { course, lesson } = await getLesson(params);
  const details = <LessonDetails params={params} />;

  return (
    <>
      <MobileLessonDrawer title={lesson.title} path={`/learn/${course.slug}/${lesson.slug}`}>
        {details}
      </MobileLessonDrawer>
      <div className="mx-auto hidden w-full max-w-4xl p-8 md:block">
        {details}
      </div>
    </>
  );
}

export default function ModulePage({ params }: LessonParams) {
  return <Suspense><ModuleContent params={params} /></Suspense>;
}
