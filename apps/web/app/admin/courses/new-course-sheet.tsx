"use client";

import { IconPlus } from "@tabler/icons-react";
import type { CourseOptions } from "@repo/shared/learn";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

import { createAdminCourse } from "./actions";
import { CourseTaxonomyFields } from "./taxonomy-fields";

function CourseForm({ options, onSuccess }: { options: CourseOptions; onSuccess: () => void }) {
  const [draft, setDraft] = useState({ title: "", description: "" });
  const [state, action, pending] = useActionState(async (_: { error?: string }, form: FormData) => {
    const result = await createAdminCourse(form);
    if (!result.error) onSuccess();
    return result;
  }, {});

  return (
    <form action={action} className="flex min-h-0 flex-1 flex-col">
      <FieldGroup className="overflow-y-auto px-4 pb-4">
        <Field>
          <FieldLabel htmlFor="course-title">Course title</FieldLabel>
          <Input id="course-title" name="title" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} maxLength={120} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="course-description">Description</FieldLabel>
          <Textarea id="course-description" name="description" value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} maxLength={500} rows={4} required />
        </Field>
        <CourseTaxonomyFields options={options} disabled={pending} />
        {state.error && <FieldError role="alert">{state.error}</FieldError>}
      </FieldGroup>
      <SheetFooter className="shrink-0 sm:flex-row sm:justify-end">
        <SheetClose render={<Button variant="outline" disabled={pending} />}>Cancel</SheetClose>
        <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create course"}</Button>
      </SheetFooter>
    </form>
  );
}

export function NewCourseSheet({ options }: { options: CourseOptions }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button />}>
        <IconPlus data-icon="inline-start" aria-hidden="true" />
        New course
      </SheetTrigger>
      <SheetContent className="data-[side=right]:w-full sm:data-[side=right]:max-w-md">
        <SheetHeader>
          <SheetTitle>New course</SheetTitle>
          <SheetDescription>Create a private draft to start building its curriculum.</SheetDescription>
        </SheetHeader>
        {open && <CourseForm options={options} onSuccess={() => { setOpen(false); router.refresh(); }} />}
      </SheetContent>
    </Sheet>
  );
}
