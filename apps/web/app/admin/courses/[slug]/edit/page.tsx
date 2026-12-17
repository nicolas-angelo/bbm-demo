import { Suspense } from "react";

import { LearningDetailsForm } from "@/components/learn/course-authoring";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAdminLinks, getAdminCourse } from "@/lib/admin-courses";

type Props = { params: Promise<{ slug: string }> };

async function EditCourse({ params }: Props) {
  const { slug } = await params;
  const [{ title, description }, { coursesHref }] = await Promise.all([getAdminCourse(slug), courseAdminLinks()]);

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Edit course</h1>
      <LearningDetailsForm courseSlug={slug} details={{ title, description }} back={`${coursesHref}/${slug}`} />
    </div>
  );
}

export default function AdminCourseEdit(props: Props) {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading course" />}><EditCourse {...props} /></Suspense>;
}
