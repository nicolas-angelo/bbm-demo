import type { CourseSummary } from "@repo/shared/learn";
import { ArrowUpRight, BookOpen, Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { ContentViewNav } from "@/components/content-view-nav";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { contentMode, listContent, type ContentSearchParams } from "@/lib/learning";
import { navigation } from "@/lib/navigation";

export const metadata: Metadata = { title: "Course library" };

function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Card className="min-w-0 gap-0 py-0">
      {course.coverImage && (
        <div className="relative aspect-video overflow-hidden bg-muted">
          <Image
            src={course.coverImage}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <CardHeader className="gap-3 px-5 pt-5">
        {course.coverImage ? (
          <Badge variant="outline" className="max-w-full truncate">{course.category}</Badge>
        ) : (
          <div className="flex min-w-0 items-center justify-between gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <Badge variant="outline" className="max-w-full truncate">{course.category}</Badge>
          </div>
        )}
        <h2 className="font-heading text-xl font-semibold tracking-tight wrap-anywhere">{course.title}</h2>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 px-5 py-5">
        <p className="text-sm/6 wrap-anywhere text-muted-foreground">{course.description}</p>
        <p className="mt-auto flex items-center gap-2 text-sm font-medium">
          <BookOpen className="size-4 text-muted-foreground" aria-hidden="true" />
          {course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"}
        </p>
      </CardContent>
      <CardFooter className="px-5">
        <Link
          href={`/learn/${course.slug}`}
          className={buttonVariants({ variant: "outline", className: "w-full justify-between" })}
          aria-label={`Open course: ${course.title}`}
        >
          Open course
          <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}

async function CourseDirectory({ searchParams }: { searchParams: ContentSearchParams }) {
  const mode = await contentMode(searchParams);
  const courses = await listContent("courses", mode);

  return (
    <div className="flex flex-col gap-4">
      <ContentViewNav href={navigation.catalog.href} mode={mode} />
      {courses.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => <CourseCard key={course.slug} course={course} />)}
        </div>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No courses to show</EmptyTitle>
            {mode === "all" && <EmptyDescription>Create a course to start building its curriculum.</EmptyDescription>}
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}

export default function CourseCatalogPage({ searchParams }: { searchParams: ContentSearchParams }) {
  return (
    <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
      <header className="rounded-xl border border-primary/20 bg-linear-to-br from-primary/15 via-card to-card px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Course library</h1>
            <p className="mt-3 max-w-2xl text-sm/6 text-muted-foreground sm:text-base/7">Build engineering skills through focused video modules and hands-on practice.</p>
          </div>
          <Link href="/learn/new" className={buttonVariants({ variant: "outline" })}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            New course
          </Link>
        </div>
      </header>
      <Suspense fallback={<Skeleton role="status" aria-label="Loading courses" className="h-64 w-full" />}>
        <CourseDirectory searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
