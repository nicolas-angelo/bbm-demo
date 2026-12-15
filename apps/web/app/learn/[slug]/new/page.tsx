import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ModuleCreationForm } from "@/components/learn/course-authoring";
import { PageIntro } from "@/components/learning-views";
import { Skeleton } from "@/components/ui/skeleton";
import { getCourse } from "@/lib/courses";

export const metadata: Metadata = { title: "New module" };

type Props = { params: Promise<{ slug: string }> };

async function ModuleEditor({ params }: Props) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course?.canEdit) notFound();

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-6 p-4 wrap-anywhere sm:p-8">
      <PageIntro title="New module" description={course.title} />
      <ModuleCreationForm courseSlug={course.slug} />
    </div>
  );
}

export default function NewModulePage(props: Props) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full max-w-2xl" role="status"><span className="sr-only">Loading course</span></Skeleton>}>
      <ModuleEditor {...props} />
    </Suspense>
  );
}
