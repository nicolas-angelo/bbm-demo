import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CourseCard, CourseGrid, PageIntro } from "@/components/learning-views";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { listCourseProgress } from "@/lib/courses";
import { navigation } from "@/lib/navigation";

export const metadata: Metadata = { title: "My Courses" };

async function StartedCourses() {
  const courses = await listCourseProgress();

  if (!courses.length) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon"><BookOpen aria-hidden="true" /></EmptyMedia>
          <EmptyTitle><h2>No courses started yet</h2></EmptyTitle>
          <EmptyDescription>Open a lesson to add the course here and start tracking your progress.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href={navigation.catalog.href} className={buttonVariants({ variant: "outline" })}>Browse courses</Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <CourseGrid>
      {courses.map((course) => <CourseCard key={course.slug} course={course} />)}
    </CourseGrid>
  );
}

export default function MyCoursesPage() {
  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="My Courses" description="Pick up where you left off and track the modules you’ve completed." />
      <Suspense fallback={<Skeleton role="status" aria-label="Loading course progress" className="h-44 w-full" />}>
        <StartedCourses />
      </Suspense>
    </div>
  );
}
