import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";

import { CourseCard, CourseGrid, PageIntro } from "@/components/learning-views";
import { catalogCourses } from "@/lib/learning";

export const metadata: Metadata = { title: "Browse Courses" };

export default async function CourseCatalogPage() {
  await auth.protect();

  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="Browse Courses" description="Explore courses you haven’t enrolled in yet." />
      <CourseGrid>
        {catalogCourses.map((course) => <CourseCard key={course.title} course={course} />)}
      </CourseGrid>
    </div>
  );
}
