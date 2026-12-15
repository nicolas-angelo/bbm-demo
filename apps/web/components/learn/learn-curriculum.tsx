import type { Course } from "@repo/shared/learn";
import { BookOpen, ChevronDown, Play } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

function CurriculumLinks({ course, activeSlug }: { course: Course; activeSlug?: string }) {
  return (
    <nav aria-label="Course curriculum" className="flex flex-col gap-4">
      <Link
        href={`/learn/${course.slug}`}
        aria-current={activeSlug ? undefined : "page"}
        className="rounded-lg px-2 py-1.5 text-sm font-medium wrap-anywhere text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
      >
        Course overview
      </Link>
      {course.modules.length > 0 && (
        <ol className="flex flex-col gap-1 border-l pl-2">
          {course.modules.map((module) => {
            const current = module.slug === activeSlug;
            return (
              <li key={module.slug}>
                <Link
                  href={`/learn/${course.slug}/${module.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex items-start gap-2 rounded-lg px-2 py-2 text-sm wrap-anywhere hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                    current ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground",
                  )}
                >
                  <Play className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  <span>{module.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </nav>
  );
}

export function CourseFrame({ course, activeSlug, children }: { course: Course; activeSlug?: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[12rem_minmax(0,1fr)] xl:gap-8">
      <aside className="hidden min-w-0 xl:block">
        <div className="sticky top-6 flex max-h-[calc(100dvh-3rem)] flex-col gap-4 overflow-y-auto rounded-xl border bg-card p-3">
          <div className="flex min-w-0 items-start gap-2 px-2 py-1">
            <BookOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-semibold wrap-anywhere">{course.title}</p>
          </div>
          <CurriculumLinks course={course} activeSlug={activeSlug} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
        <details className="group rounded-xl border bg-card xl:hidden">
          <summary className="flex min-w-0 cursor-pointer list-none items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium marker:hidden focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <BookOpen className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            Course curriculum
            <ChevronDown className="ml-auto size-4 shrink-0 text-muted-foreground group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t p-3">
            <CurriculumLinks course={course} activeSlug={activeSlug} />
          </div>
        </details>
        {children}
      </div>
    </div>
  );
}
