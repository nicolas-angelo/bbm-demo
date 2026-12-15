import type { Metadata } from "next";

import { CourseCreationForm } from "@/components/learn/course-authoring";
import { LearnAppBar } from "@/components/learn/learn-app-bar";
import { PageIntro } from "@/components/learning-views";

export const metadata: Metadata = { title: "New course" };

export default function NewCoursePage() {
  return (
    <>
      <LearnAppBar />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 sm:p-8">
        <PageIntro title="New course" description="Set up a course, then add modules and videos." />
        <CourseCreationForm />
      </main>
    </>
  );
}
