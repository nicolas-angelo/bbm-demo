import { ArrowRight, BookOpen, BriefcaseBusiness, CalendarClock, ListChecks, Terminal } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { CourseProgressBar, resumeCourseHref } from "@/components/learning-views";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BackendError } from "@/lib/backend";
import { listCourseProgress, listCourses } from "@/lib/courses";
import { interviewPrompts, jobPostings } from "@/lib/learning";
import { applicationDetailPath, navigation } from "@/lib/navigation";
import { nextFollowUp, TrackerError } from "@/lib/tracker";
import { formatTrackerDate } from "@/lib/tracker-date";

const areas = [
  {
    title: "Job search",
    description: "Explore engineering roles across experience levels.",
    icon: BriefcaseBusiness,
    href: "/jobs",
    action: "Browse jobs",
    previews: jobPostings.map((job) => ({ title: job.title, detail: `${job.company} · ${job.location}` })),
  },
  {
    title: "Engineering skills",
    description: "Build foundations and deepen your technical craft.",
    icon: BookOpen,
    href: navigation.catalog.href,
    action: "Explore courses",
  },
  {
    title: "Interview prep",
    description: "Practice the kinds of questions engineers face in interviews.",
    icon: ListChecks,
    href: "/interviews",
    action: "Practice interviews",
    previews: interviewPrompts.map((prompt) => ({ title: prompt.title, detail: prompt.category })),
  },
];

async function NextFollowUp() {
  const followUp = await nextFollowUp().catch((error: unknown) => {
    if (error instanceof TrackerError) return null;
    throw error;
  });
  if (!followUp) return null;

  return (
    <Link className="flex items-start gap-2 rounded-lg border bg-accent p-3 text-sm text-accent-foreground hover:underline" href={applicationDetailPath(followUp.id)}>
      <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words"><strong>Next follow-up · {formatTrackerDate(followUp.followUpOn)}</strong><br />{followUp.nextAction ?? `Follow up with ${followUp.company}`} · {followUp.role}</span>
    </Link>
  );
}

async function CoursePreviews() {
  const started = await listCourseProgress().catch((error) => {
    if (error instanceof BackendError) return [];
    throw error;
  });
  if (started.length) {
    return (
      <ul className="divide-y border-y">
        {started.slice(0, 3).map((course) => (
          <li key={course.slug} className="flex flex-col gap-2 py-3">
            <Link href={resumeCourseHref(course)} className="w-fit text-sm font-medium hover:underline">{course.title}</Link>
            <CourseProgressBar course={course} />
          </li>
        ))}
      </ul>
    );
  }

  const courses = await listCourses().catch((error) => {
    if (error instanceof BackendError) return [];
    throw error;
  });
  if (!courses.length) return null;

  return (
    <ul className="divide-y border-y">
      {courses.slice(0, 3).map((course) => (
        <li key={course.slug} className="flex flex-col gap-1 py-3">
          <Link href={`/learn/${encodeURIComponent(course.slug)}`} className="w-fit text-sm font-medium hover:underline">{course.title}</Link>
          <span className="text-xs text-muted-foreground">{course.category} · {course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      <section className="dashboard-hero relative isolate overflow-hidden rounded-2xl border border-primary/25 px-6 py-9 sm:px-9 sm:py-12" aria-labelledby="dashboard-title">
        <div className="relative flex flex-col gap-3 sm:max-w-[58%]">
          <h1 id="dashboard-title" className="text-3xl font-semibold tracking-tight sm:text-5xl">Engineering dashboard</h1>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Find your next engineering role, sharpen your skills, and prepare for technical interviews.
          </p>
        </div>
        <div className="dashboard-hero-art pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-2/5 items-center justify-center sm:flex" aria-hidden="true">
          <div className="grid size-24 rotate-[-10deg] place-items-center rounded-3xl border border-primary/25 bg-background/85 text-primary shadow-lg xl:size-28">
            <Terminal className="size-12" strokeWidth={1.25} />
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {areas.map(({ title, description, icon: Icon, href, action, previews }) => (
          <Card key={href} className="min-w-0">
            <CardHeader className="gap-2">
              <span className="mb-1 grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <CardTitle><h2 className="text-lg font-semibold tracking-tight">{title}</h2></CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3">
              {href === "/jobs" && <Suspense fallback={null}><NextFollowUp /></Suspense>}
              {previews ? <ul className="divide-y border-y">
                {previews.map((preview) => (
                  <li key={preview.title} className="flex flex-col gap-1 py-3">
                    <span className="text-sm font-medium">{preview.title}</span>
                    <span className="text-xs text-muted-foreground">{preview.detail}</span>
                  </li>
                ))}
              </ul> : <Suspense fallback={null}><CoursePreviews /></Suspense>}
            </CardContent>
            <CardFooter className="flex-wrap gap-2">
              <Link href={href} className={buttonVariants({ variant: "outline", className: "w-full justify-between" })}>
                {action} <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
