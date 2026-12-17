"use client";

import type { CourseOptions, CourseSummary } from "@repo/shared/learn";
import { useRouter } from "next/navigation";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";

import { publishAdminCourse, saveAdminCourseTaxonomy } from "./actions";
import { CourseTaxonomyFields } from "./taxonomy-fields";

export function CoursePublication({ slug, published }: Pick<CourseSummary, "slug" | "published">) {
  const router = useRouter();
  const [state, action, pending] = useActionState(async () => {
    const result = await publishAdminCourse(slug, !published);
    if (!result.error) router.refresh();
    return result;
  }, {});

  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <Button type="submit" variant={published ? "outline" : "default"} disabled={pending}>
        {pending ? "Saving…" : published ? "Unpublish course" : "Publish course"}
      </Button>
      {state.error && <FieldError role="alert">{state.error}</FieldError>}
    </form>
  );
}

export function CourseTaxonomyForm({ course, options }: { course: CourseSummary; options: CourseOptions }) {
  const [state, action, pending] = useActionState(saveAdminCourseTaxonomy.bind(null, course.slug), {});

  return (
    <form action={action} className="flex flex-col gap-4">
      <FieldGroup><CourseTaxonomyFields options={options} initial={course} disabled={pending} /></FieldGroup>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" disabled={pending}>{pending ? "Saving…" : "Save categories and tracks"}</Button>
        {state.saved && <p role="status" className="text-sm text-muted-foreground">Saved.</p>}
        {state.error && <FieldError role="alert">{state.error}</FieldError>}
      </div>
    </form>
  );
}
