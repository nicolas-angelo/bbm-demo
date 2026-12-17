import { IconArrowUpRight } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAdminLinks, getAdminCourseOptions, listAdminCourses } from "@/lib/admin-courses";

import { NewCourseSheet } from "./new-course-sheet";

export const metadata: Metadata = { title: "Manage courses" };

async function Courses() {
  const [courses, options, { coursesHref }] = await Promise.all([listAdminCourses(), getAdminCourseOptions(), courseAdminLinks()]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Courses</h1>
          <p className="text-sm text-muted-foreground">Review the course library and continue building your drafts.</p>
        </div>
        <NewCourseSheet options={options} />
      </header>
      {courses.length ? (
        <ItemGroup aria-label="Courses">
          {courses.map(course => (
            <Item key={course.slug} role="listitem" variant="outline">
              <ItemContent className="min-w-40">
                <ItemTitle className="wrap-anywhere">{course.title}</ItemTitle>
                <ItemDescription>{course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"}{course.categories.length ? ` · ${course.categories.join(", ")}` : ""}</ItemDescription>
              </ItemContent>
              <ItemActions className="flex-wrap">
                <Badge variant={course.published ? "default" : "outline"}>{course.published ? "Published" : "Draft"}</Badge>
                <Link
                  href={`${coursesHref}/${encodeURIComponent(course.slug)}`}
                  className={buttonVariants({ variant: "ghost" })}
                  aria-label={`Manage course: ${course.title}`}
                >
                  Manage course
                  <IconArrowUpRight data-icon="inline-end" aria-hidden="true" />
                </Link>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      ) : (
        <Empty className="border"><EmptyHeader><EmptyTitle>No courses yet</EmptyTitle></EmptyHeader></Empty>
      )}
    </div>
  );
}

export default function AdminCoursesPage() {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading courses" />}><Courses /></Suspense>;
}
