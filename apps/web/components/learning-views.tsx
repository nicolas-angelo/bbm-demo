import type { CourseProgress } from "@repo/shared/learn";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { jobPostings } from "@/lib/learning";

export function PageIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="text-sm text-muted-foreground sm:text-base">{description}</p>
    </div>
  );
}

export function CourseProgressBar({ course }: { course: CourseProgress }) {
  const progress = Math.round((course.completedModules / course.moduleCount) * 100);
  const completed = `${course.completedModules} of ${course.moduleCount} modules complete`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-2 text-xs text-muted-foreground">
        <span>{completed}</span>
        <span className="tabular-nums">{progress}%</span>
      </div>
      <Progress value={progress} aria-label={`${course.title} progress`} aria-valuetext={completed} />
    </div>
  );
}

export function resumeCourseHref(course: CourseProgress) {
  return `/learn/${encodeURIComponent(course.slug)}/${encodeURIComponent(course.resumeModuleSlug)}`;
}

export function CourseCard({ course }: { course: CourseProgress }) {
  const action = course.completedModules === course.moduleCount ? "Review course" : "Continue course";
  return (
    <Card className="min-w-0">
      <CardHeader className="gap-2">
        <Badge variant="secondary" className="w-fit">{course.category}</Badge>
        <CardTitle><h2 className="text-base leading-snug">{course.title}</h2></CardTitle>
        <CardDescription>{course.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <CourseProgressBar course={course} />
      </CardContent>
      <CardFooter>
        <Link
          href={resumeCourseHref(course)}
          className={buttonVariants({ variant: "outline", className: "w-full justify-between" })}
          aria-label={`${action}: ${course.title}`}
        >
          {action}
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}

export function JobList({ jobs, renderAction }: { jobs: typeof jobPostings; renderAction?: (job: (typeof jobPostings)[number]) => ReactNode }) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card text-card-foreground">
      {jobs.map((job) => (
        <li key={job.id} className="flex flex-wrap items-center gap-3 p-4 sm:px-5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
            <BriefcaseBusiness className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 basis-40">
            <p className="text-sm font-medium">{job.title}</p>
            <p className="text-xs text-muted-foreground">{job.company} · {job.location}</p>
          </div>
          <Badge variant="outline">{job.type}</Badge>
          {renderAction?.(job)}
        </li>
      ))}
    </ul>
  );
}

export function CourseGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
