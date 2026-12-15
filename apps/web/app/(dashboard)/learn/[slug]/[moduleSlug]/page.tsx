import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CourseVideo } from "@/components/learn/course-player";
import { CourseFrame } from "@/components/learn/learn-curriculum";
import { LessonNotes } from "@/components/learn/lesson-notes";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCourse } from "@/lib/courses";

export const metadata: Metadata = { title: "Course module" };

type ModulePageProps = { params: Promise<{ slug: string; moduleSlug: string }> };

async function ModuleLesson({ params }: ModulePageProps) {
  const { slug, moduleSlug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const index = course.modules.findIndex((module) => module.slug === moduleSlug);
  const lesson = course.modules[index];
  if (!lesson) notFound();

  const previous = course.modules[index - 1];
  const next = course.modules[index + 1];
  const hasNotes = lesson.body.trim().length > 0;
  const courseHref = `/learn/${course.slug}`;

  return (
    <CourseFrame course={course} activeSlug={lesson.slug}>
      <header className="flex min-w-0 flex-col gap-3">
        <Link href={courseHref} className="self-start rounded-sm text-sm font-medium wrap-anywhere text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          {course.title}
        </Link>
        <h1 className="font-heading text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{lesson.title}</h1>
        <p className="max-w-2xl text-sm/6 wrap-anywhere text-muted-foreground sm:text-base/7">{lesson.description}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
          <span>Module {index + 1} of {course.moduleCount}</span>
          {(lesson.durationMinutes ?? 0) > 0 && <span className="flex items-center gap-1.5"><Clock3 className="size-4 text-muted-foreground" aria-hidden="true" />{lesson.durationMinutes} min</span>}
        </div>
      </header>
      <section aria-label="Module video" className="min-w-0">
        <CourseVideo video={{ id: `${course.slug}:${lesson.slug}`, title: lesson.title, source: lesson.video }} />
      </section>
      {(hasNotes || course.canEdit) && (
        <article aria-labelledby="lesson-notes" className="flex min-w-0 max-w-prose flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="lesson-notes" className="font-heading text-xl font-semibold tracking-tight">Lesson notes</h2>
            {course.canEdit && (
              <Link href={`${courseHref}/${lesson.slug}/notes`} className={buttonVariants({ variant: "outline" })}>Edit notes</Link>
            )}
          </div>
          {hasNotes ? <LessonNotes source={lesson.body} /> : <p className="text-sm text-muted-foreground">No lesson notes yet.</p>}
        </article>
      )}
      <nav aria-label="Module navigation" className="grid gap-3 border-t pt-5 sm:grid-cols-2">
        {previous ? (
          <Link href={`${courseHref}/${previous.slug}`} className={buttonVariants({ variant: "outline", className: "h-auto min-h-10 justify-start whitespace-normal" })}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            <span className="min-w-0 text-left wrap-anywhere">{previous.title}</span>
          </Link>
        ) : (
          <Link href={courseHref} className={buttonVariants({ variant: "outline", className: "h-auto min-h-10 justify-start" })}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Course overview
          </Link>
        )}
        {next && (
          <Link href={`${courseHref}/${next.slug}`} className={buttonVariants({ className: "h-auto min-h-10 justify-between whitespace-normal" })}>
            <span className="min-w-0 text-left wrap-anywhere">{next.title}</span>
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </CourseFrame>
  );
}

export default function ModulePage(props: ModulePageProps) {
  return (
    <Suspense fallback={<Skeleton role="status" aria-label="Loading module" className="aspect-video w-full" />}>
      <ModuleLesson {...props} />
    </Suspense>
  );
}
