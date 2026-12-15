import { Suspense } from "react";

import { LessonDetails } from "@/components/learn/lesson-details";
import { MobileLessonDrawer } from "@/components/learn/mobile-lesson-drawer";
import type { LessonParams } from "@/lib/lessons";

export default function InterceptedLessonDetails({ params }: LessonParams) {
  return (
    <MobileLessonDrawer>
      <Suspense>
        <LessonDetails params={params} />
      </Suspense>
    </MobileLessonDrawer>
  );
}
