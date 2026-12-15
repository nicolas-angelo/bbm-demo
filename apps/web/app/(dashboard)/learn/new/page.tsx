import type { Metadata } from "next";

import { CourseCreationForm } from "@/components/learn/course-authoring";
import { PageIntro } from "@/components/learning-views";

export const metadata: Metadata = { title: "New course" };

export default function NewCoursePage() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <PageIntro title="New course" description="Set up a course, then add modules and videos." />
      <CourseCreationForm />
    </div>
  );
}
