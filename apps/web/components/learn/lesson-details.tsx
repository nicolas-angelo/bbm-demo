import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import Link from "next/link";

import { LessonNotes } from "@/components/learn/lesson-notes";
import { LessonCompletion } from "@/components/learn/lesson-progress";
import { buttonVariants } from "@/components/ui/button";
import { getLesson, type LessonParams } from "@/lib/lessons";

export async function LessonDetails({ params }: LessonParams) {
  const { course, lesson, index } = await getLesson(params);
  const previous = course.modules[index - 1];
  const next = course.modules[index + 1];
  const hasNotes = lesson.body.trim().length > 0;
  const courseHref = `/learn/${course.slug}`;

  return (
    <div className="flex min-w-0 flex-col gap-6 md:gap-8">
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
      <LessonCompletion />
      {(hasNotes || course.canEdit) && (
        <article aria-label="Lesson notes" className="flex min-w-0 max-w-prose flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-semibold tracking-tight">Lesson notes</h2>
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
    </div>
  );
}
