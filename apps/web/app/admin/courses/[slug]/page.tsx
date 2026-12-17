import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAdminLinks, getAdminCourse, getAdminCourseOptions } from "@/lib/admin-courses";

import { CoursePublication, CourseTaxonomyForm } from "../course-controls";

type Params = { params: Promise<{ slug: string }> };

async function CourseManagement({ params }: Params) {
  const { slug } = await params;
  const [course, options, { coursesHref, dashboardOrigin }] = await Promise.all([
    getAdminCourse(slug), getAdminCourseOptions(), courseAdminLinks(),
  ]);
  const href = `${coursesHref}/${course.slug}`;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <Badge variant={course.published ? "default" : "outline"}>{course.published ? "Published" : "Draft"}</Badge>
          <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere">{course.title}</h1>
          <p className="text-sm text-muted-foreground wrap-anywhere">{course.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${href}/edit`} className={buttonVariants({ variant: "outline" })}>Edit course</Link>
          <CoursePublication slug={course.slug} published={course.published} />
          {course.published && (
            <a href={`${dashboardOrigin}/learn/${course.slug}`} className={buttonVariants({ variant: "ghost" })}>View live course</a>
          )}
        </div>
      </header>
      <Card>
        <CardHeader><CardTitle><h2>Categories and tracks</h2></CardTitle></CardHeader>
        <CardContent><CourseTaxonomyForm course={course} options={options} /></CardContent>
      </Card>
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Modules</h2>
          <Link href={`${href}/modules/new`} className={buttonVariants({ variant: "outline" })}>
            <IconPlus data-icon="inline-start" aria-hidden="true" /> Add module
          </Link>
        </div>
        {course.modules.length ? (
          <ItemGroup aria-label="Course modules">
            {course.modules.map(module => (
              <Item key={module.slug} role="listitem" variant="outline">
                <ItemContent><ItemTitle className="wrap-anywhere">{module.title}</ItemTitle></ItemContent>
                <ItemActions>
                  <Link href={`${href}/modules/${module.slug}/edit`} className={buttonVariants({ variant: "ghost" })}
                    aria-label={`Edit module: ${module.title}`}>Edit module</Link>
                  <Link href={`${href}/modules/${module.slug}/notes`} className={buttonVariants({ variant: "ghost" })}
                    aria-label={`Edit notes for ${module.title}`}>Edit notes</Link>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        ) : <p className="text-sm text-muted-foreground">No modules yet.</p>}
      </section>
    </div>
  );
}

export default function AdminCoursePage(props: Params) {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading course" />}><CourseManagement {...props} /></Suspense>;
}
