import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { CourseSidebar } from "@/components/learn/course-sidebar";
import { LearnAppBar } from "@/components/learn/learn-app-bar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getCourse } from "@/lib/courses";

type Props = { params: Promise<{ slug: string }>; children: ReactNode };

async function CourseShell({ params, children }: Props) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  return (
    <SidebarProvider>
      <CourseSidebar
        title={course.title}
        courseHref={`/learn/${course.slug}`}
        modules={course.modules.map(({ slug, title }) => ({ slug, title }))}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <LearnAppBar withSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </SidebarProvider>
  );
}

export default function CourseLayout(props: Props) {
  return <Suspense><CourseShell {...props} /></Suspense>;
}
