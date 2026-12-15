import { ArrowRight, BookOpen, BriefcaseBusiness, CalendarClock, ListChecks, Terminal } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { DashboardGreeting } from "@/components/dashboard-greeting";
import { ForYou } from "@/components/for-you";
import { CourseProgressBar, resumeCourseHref } from "@/components/learning-views";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BackendError } from "@/lib/backend";
import { listCourseProgress } from "@/lib/courses";
import { listContent } from "@/lib/learning";
import { applicationDetailPath, navigation } from "@/lib/navigation";
import { nextFollowUp, TrackerError } from "@/lib/tracker";
import { formatTrackerDate } from "@/lib/tracker-date";

const areas = [
  {
    title: "Job search",
    description: "Explore engineering roles across experience levels.",
    icon: BriefcaseBusiness,
    href: navigation.jobs.href,
    action: "Browse jobs",
    previews: JobPreviews,
  },
  {
    title: "Engineering skills",
    description: "Build foundations and deepen your technical craft.",
    icon: BookOpen,
    href: navigation.catalog.href,
    action: "Explore courses",
    previews: CoursePreviews,
  },
  {
    title: "Interview prep",
    description: "Practice the kinds of questions engineers face in interviews.",
    icon: ListChecks,
    href: navigation.interviews.href,
    action: "Practice interviews",
    previews: InterviewPreviews,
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

function emptyOnBackendError(error: unknown): [] {
  if (error instanceof BackendError) return [];
  throw error;
}

async function RecommendedArticles() {
  const articles = await listContent("articles").catch(emptyOnBackendError);
  return <ForYou articles={articles} />;
}

function PreviewList({ previews }: { previews: { id: string; title: string; detail: string }[] }) {
  if (!previews.length) return null;

  return (
    <ul className="divide-y border-y">
      {previews.map((preview) => (
        <li key={preview.id} className="flex flex-col gap-1 py-3">
          <span className="text-sm font-medium">{preview.title}</span>
          <span className="text-xs text-muted-foreground">{preview.detail}</span>
        </li>
      ))}
    </ul>
  );
}

async function JobPreviews() {
  const jobs = await listContent("jobs", "recommended", 3).catch(emptyOnBackendError);
  return <PreviewList previews={jobs.map((job) => ({ id: job.id, title: job.title, detail: `${job.company} · ${job.location}` }))} />;
}

async function InterviewPreviews() {
  const prompts = await listContent("interviews", "recommended", 3).catch(emptyOnBackendError);
  return <PreviewList previews={prompts.map((prompt) => ({ id: prompt.id, title: prompt.title, detail: prompt.category }))} />;
}

async function CoursePreviews() {
  const started = await listCourseProgress().catch(emptyOnBackendError);
  const active = started.filter((course) => course.completedModules < course.moduleCount);
  if (active.length) {
    return (
      <ul className="divide-y border-y">
        {active.slice(0, 3).map((course) => (
          <li key={course.slug} className="flex flex-col gap-2 py-3">
            <Link href={resumeCourseHref(course)} className="w-fit text-sm font-medium hover:underline">{course.title}</Link>
            <CourseProgressBar course={course} />
          </li>
        ))}
      </ul>
    );
  }

  const courses = await listContent("courses", "recommended", 3).catch(emptyOnBackendError);
  if (!courses.length) return null;

  return (
    <ul className="divide-y border-y">
      {courses.map((course) => (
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
    <div className="flex min-w-0 flex-col gap-8 sm:gap-10">
      <section className="dashboard-hero relative isolate overflow-hidden rounded-2xl border border-primary/25 px-6 py-9 sm:px-9 sm:py-12" aria-labelledby="dashboard-title">
        <div className="relative flex flex-col gap-3 sm:max-w-[58%]">
          <DashboardGreeting />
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

      <Suspense fallback={<Skeleton role="status" aria-label="Loading recommended articles" className="h-56 w-full" />}>
        <RecommendedArticles />
      </Suspense>

      <div className="grid gap-4 lg:grid-cols-3">
        {areas.map(({ title, description, icon: Icon, href, action, previews: Previews }) => (
          <Card key={href} className="min-w-0">
            <CardHeader className="gap-2">
              <span className="mb-1 grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <CardTitle><h2 className="text-lg font-semibold tracking-tight">{title}</h2></CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3">
              {href === navigation.jobs.href && <Suspense fallback={null}><NextFollowUp /></Suspense>}
              <Suspense fallback={null}><Previews /></Suspense>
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
