import { Suspense } from "react";

import { LessonDetails } from "@/components/learn/lesson-details";
import { MobileLessonDrawer } from "@/components/learn/mobile-lesson-drawer";
import { getLesson, type LessonParams } from "@/lib/lessons";

async function InterceptedDrawer({ params }: LessonParams) {
  const { lesson } = await getLesson(params);
  return <MobileLessonDrawer title={lesson.title}><LessonDetails params={params} /></MobileLessonDrawer>;
}

export default function InterceptedLessonDetails({ params }: LessonParams) {
  return (
    <Suspense><InterceptedDrawer params={params} /></Suspense>
  );
}
