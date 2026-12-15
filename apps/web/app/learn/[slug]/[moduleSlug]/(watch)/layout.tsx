import { Suspense, type ReactNode } from "react";

import { LessonWatchView } from "@/components/learn/course-player";
import { LessonProgressProvider } from "@/components/learn/lesson-progress";
import { Skeleton } from "@/components/ui/skeleton";
import { getLesson, type LessonParams } from "@/lib/lessons";

type WatchLayoutProps = LessonParams & { children: ReactNode; details: ReactNode };

async function LessonVideo({ params, children, details }: WatchLayoutProps) {
  const { lesson, course } = await getLesson(params);

  return (
    <LessonProgressProvider key={`${course.slug}:${lesson.slug}`} courseSlug={course.slug} lessonSlug={lesson.slug}>
      <LessonWatchView
        details={details}
        lessonPath={`/learn/${course.slug}/${lesson.slug}`}
        video={{ id: `${course.slug}:${lesson.slug}`, title: lesson.title, source: lesson.video }}
      >
        {children}
      </LessonWatchView>
    </LessonProgressProvider>
  );
}

export default function WatchLayout(props: WatchLayoutProps) {
  return (
    <Suspense fallback={<Skeleton role="status" aria-label="Loading video" className="aspect-video w-full rounded-none" />}>
      <LessonVideo {...props} />
    </Suspense>
  );
}
