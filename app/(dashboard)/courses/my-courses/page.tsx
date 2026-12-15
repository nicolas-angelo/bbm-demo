import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";

import { CourseCard, CourseGrid, PageIntro } from "@/components/learning-views";
import { enrolledCourses } from "@/lib/learning";

export const metadata: Metadata = { title: "My Courses" };

export default async function MyCoursesPage() {
  await auth.protect();

  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="My Courses" description="Track your progress across the courses you’re enrolled in." />
      <CourseGrid>
        {enrolledCourses.map((course) => <CourseCard key={course.title} course={course} />)}
      </CourseGrid>
    </div>
  );
}
