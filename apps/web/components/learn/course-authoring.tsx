"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { createCourse, createCourseModule, saveModuleNotes } from "@/app/(dashboard)/learn/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { navigation } from "@/lib/navigation";

const sourceOptions = {
  vimeo: { label: "Vimeo", placeholder: "https://vimeo.com/1084537", help: "Paste a Vimeo video URL." },
  youtube: { label: "YouTube", placeholder: "https://www.youtube.com/watch?v=…", help: "Paste a YouTube video URL." },
  asset: { label: "Uploaded video asset", placeholder: "https://media.example.com/lesson.mp4", help: "Paste the HTTPS URL of a video you already uploaded." },
};

function FormFooter({ back, error, pending, label }: { back: string; error?: string; pending: boolean; label: string }) {
  return (
    <>
      {error && <FieldError role="alert" className="px-(--card-spacing)">{error}</FieldError>}
      <CardFooter className="flex-wrap justify-end gap-2">
        <Link href={back} className={buttonVariants({ variant: "outline" })}>Cancel</Link>
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : label}</Button>
      </CardFooter>
    </>
  );
}

export function CourseCreationForm() {
  const [state, action, pending] = useActionState(createCourse, {});
  const [draft, setDraft] = useState({ title: "", category: "", description: "" });

  return (
    <form action={action}>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="course-title">Course title</FieldLabel>
              <Input id="course-title" name="title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} maxLength={120} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="course-category">Category</FieldLabel>
              <Input id="course-category" name="category" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} maxLength={60} />
            </Field>
            <Field>
              <FieldLabel htmlFor="course-description">Description</FieldLabel>
              <Textarea id="course-description" name="description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} maxLength={500} rows={4} required />
            </Field>
          </FieldGroup>
        </CardContent>
        <FormFooter back={navigation.catalog.href} error={state.error} pending={pending} label="Create course" />
      </Card>
    </form>
  );
}

export function ModuleCreationForm({ courseSlug }: { courseSlug: string }) {
  const [state, action, pending] = useActionState(createCourseModule.bind(null, courseSlug), {});
  const [source, setSource] = useState<keyof typeof sourceOptions>("vimeo");
  const [draft, setDraft] = useState({ title: "", description: "", body: "", durationMinutes: "", videoUrl: "" });
  const selected = sourceOptions[source];

  return (
    <form action={action}>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="module-title">Module title</FieldLabel>
              <Input id="module-title" name="title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} maxLength={120} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="module-description">Description</FieldLabel>
              <Textarea id="module-description" name="description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} maxLength={500} rows={2} required />
            </Field>
            <LessonNotesField value={draft.body} onChange={(body) => setDraft({ ...draft, body })} />
            <FieldGroup className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="module-source">Video source</FieldLabel>
                <NativeSelect id="module-source" name="videoType" value={source} onChange={(event) => setSource(event.target.value as keyof typeof sourceOptions)} className="w-full">
                  {Object.entries(sourceOptions).map(([value, { label }]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="module-duration">Duration in minutes</FieldLabel>
                <Input id="module-duration" name="durationMinutes" type="number" min={1} max={600} step={1} value={draft.durationMinutes} onChange={(event) => setDraft({ ...draft, durationMinutes: event.target.value })} />
              </Field>
            </FieldGroup>
            <Field>
              <FieldLabel htmlFor="module-url">Video URL</FieldLabel>
              <Input id="module-url" name="videoUrl" type="url" aria-describedby="module-video-source-hint" placeholder={selected.placeholder} value={draft.videoUrl} onChange={(event) => setDraft({ ...draft, videoUrl: event.target.value })} maxLength={4096} required />
              <FieldDescription id="module-video-source-hint">{selected.help}</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <FormFooter back={`/learn/${encodeURIComponent(courseSlug)}`} error={state.error} pending={pending} label="Create module" />
      </Card>
    </form>
  );
}

function LessonNotesField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Field>
      <FieldLabel htmlFor="module-body">Lesson notes (MDX)</FieldLabel>
      <Textarea
        id="module-body"
        name="body"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={20000}
        rows={8}
        className="font-mono"
        aria-describedby="lesson-notes-format"
      />
      <FieldDescription id="lesson-notes-format">
        Use Markdown for headings, lists, links, and code. Wrap a callout in <code>{"<Callout>…</Callout>"}</code>.
      </FieldDescription>
    </Field>
  );
}

export function LessonNotesForm({ courseSlug, moduleSlug, body }: { courseSlug: string; moduleSlug: string; body: string }) {
  const [state, action, pending] = useActionState(saveModuleNotes.bind(null, courseSlug, moduleSlug), {});
  const [draft, setDraft] = useState(body);

  return (
    <form action={action}>
      <Card>
        <CardContent>
          <LessonNotesField value={draft} onChange={setDraft} />
        </CardContent>
        <FormFooter back={`/learn/${courseSlug}/${moduleSlug}`} error={state.error} pending={pending} label="Save notes" />
      </Card>
    </form>
  );
}
