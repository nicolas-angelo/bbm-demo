import { BriefcaseBusiness } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { enrolledCourses, jobPostings } from "@/lib/learning";

export function PageIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="text-sm text-muted-foreground sm:text-base">{description}</p>
    </div>
  );
}

export function CourseCard({ course }: { course: (typeof enrolledCourses)[number] }) {
  const progress = Math.round((course.completedLessons / course.totalLessons) * 100);

  return (
    <Card>
      <CardHeader className="gap-2">
        <Badge variant="secondary" className="w-fit">{course.category}</Badge>
        <CardTitle className="text-base leading-snug">{course.title}</CardTitle>
        <CardDescription>{course.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col gap-2">
        <div className="flex justify-between gap-2 font-mono text-xs text-muted-foreground">
          <span>{course.completedLessons}/{course.totalLessons} lessons</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} aria-label={`${course.title} progress`} />
      </CardContent>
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
