import type { Metadata } from "next";
import { Suspense } from "react";

import { LessonDetails } from "@/components/learn/lesson-details";
import type { LessonParams } from "@/lib/courses";

export const metadata: Metadata = { title: "Lesson details" };

export default function LessonDetailsPage({ params }: LessonParams) {
  return (
    <div className="mx-auto w-full max-w-4xl p-4 md:p-8">
      <Suspense><LessonDetails params={params} /></Suspense>
    </div>
  );
}
