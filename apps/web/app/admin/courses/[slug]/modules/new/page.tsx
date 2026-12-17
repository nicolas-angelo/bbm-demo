import { Suspense } from "react";

import { ModuleCreationForm } from "@/components/learn/course-authoring";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAdminLinks, getAdminCourse } from "@/lib/admin-courses";

type Props = { params: Promise<{ slug: string }> };

async function ModuleCreation({ params }: Props) {
  const { slug } = await params;
  const [course, { coursesHref }] = await Promise.all([getAdminCourse(slug), courseAdminLinks()]);
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add module</h1>
        <p className="text-sm text-muted-foreground">{course.title}</p>
      </div>
      <ModuleCreationForm courseSlug={course.slug} back={`${coursesHref}/${course.slug}`} />
    </div>
  );
}

export default function AdminModuleCreation(props: Props) {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading module form" />}><ModuleCreation {...props} /></Suspense>;
}
