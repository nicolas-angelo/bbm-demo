import type { Metadata } from "next";

import { CourseCreationForm } from "@/components/learn/course-authoring";
import { CourseSidebar } from "@/components/learn/course-sidebar";
import { LearnAppBar } from "@/components/learn/learn-app-bar";
import { PageIntro } from "@/components/learning-views";
import { SidebarProvider } from "@/components/ui/sidebar";

export const metadata: Metadata = { title: "New course" };

export default function NewCoursePage() {
  return (
    <SidebarProvider>
      <CourseSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <LearnAppBar />
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 sm:p-8">
          <PageIntro title="New course" description="Set up a course, then add modules and videos." />
          <CourseCreationForm />
        </main>
      </div>
    </SidebarProvider>
  );
}
