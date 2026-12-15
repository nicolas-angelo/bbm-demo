import { ArrowRight, BookOpen, Clock3, Play, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CourseFrame } from "@/components/learn/learn-curriculum";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { getCourse } from "@/lib/courses";

export const metadata: Metadata = { title: "Course overview" };

type CourseOverviewProps = { params: Promise<{ slug: string }> };

async function CourseOverview({ params }: CourseOverviewProps) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const firstModule = course.modules[0];
  const duration = course.modules.reduce((minutes, module) => minutes + (module.durationMinutes ?? 0), 0);
  return (
    <CourseFrame course={course}>
      <header className="flex flex-col gap-5 rounded-xl border border-primary/20 bg-linear-to-br from-primary/15 via-card to-card p-5 sm:p-8">
        <Badge variant="outline" className="max-w-full self-start truncate">{course.category}</Badge>
        <div className="flex flex-col gap-3">
          <h1 className="max-w-2xl font-heading text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{course.title}</h1>
          <p className="max-w-2xl text-sm/6 wrap-anywhere text-muted-foreground sm:text-base/7">{course.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
          <span className="flex items-center gap-2"><BookOpen className="size-4 text-muted-foreground" aria-hidden="true" />{course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"}</span>
          {duration > 0 && <span className="flex items-center gap-2"><Clock3 className="size-4 text-muted-foreground" aria-hidden="true" />{duration} min</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {firstModule && (
            <Link href={`/learn/${course.slug}/${firstModule.slug}`} className={buttonVariants({ size: "lg" })}>
              <Play data-icon="inline-start" aria-hidden="true" />
              Start course
            </Link>
          )}
          {course.canEdit && (
            <Link href={`/learn/${course.slug}/new`} className={buttonVariants({ size: "lg", variant: "outline" })}>
              <Plus data-icon="inline-start" aria-hidden="true" />
              Add module
            </Link>
          )}
        </div>
      </header>
      <Card className="gap-0 py-0">
        <CardHeader className="border-b px-5 py-4 sm:px-6">
          <h2 className="font-heading text-lg font-semibold tracking-tight">Course modules</h2>
        </CardHeader>
        {course.modules.length > 0 ? (
          <CardContent className="px-0">
            <ol className="divide-y">
              {course.modules.map((module, index) => (
                <li key={module.slug}>
                  <Link
                    href={`/learn/${course.slug}/${module.slug}`}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 px-5 py-4 hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:gap-4 sm:px-6"
                  >
                    <span className="grid size-8 place-items-center rounded-lg bg-muted font-mono text-xs" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-sm font-semibold wrap-anywhere group-hover:underline group-hover:underline-offset-3">{module.title}</span>
                      <span className="text-sm/6 wrap-anywhere text-muted-foreground">{module.description}</span>
                      {(module.durationMinutes ?? 0) > 0 && <span className="text-xs text-muted-foreground">{module.durationMinutes} min</span>}
                    </span>
                    <ArrowRight className="mt-1 size-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          </CardContent>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No modules yet</EmptyTitle>
              <EmptyDescription>Modules appear here when they are added to the course.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </Card>
    </CourseFrame>
  );
}

export default function CoursePage(props: CourseOverviewProps) {
  return (
    <Suspense fallback={<Skeleton role="status" aria-label="Loading course overview" className="h-64 w-full" />}>
      <CourseOverview {...props} />
    </Suspense>
  );
}
