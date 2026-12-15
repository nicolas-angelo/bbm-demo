"use client";

import { interviewKinds, interviewLabels, stageLabels, stages, type ApplicationFields, type Interview } from "@bbm/tracker";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useState } from "react";

import { saveApplication, saveInterview, type TrackerActionState } from "@/app/(dashboard)/jobs/tracker/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { applicationDetailPath } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const blank: ApplicationFields = {
  company: "", companyWebsite: null, role: "", stage: "saved", jobUrl: null, appliedOn: null, followUpOn: null,
  nextAction: null, recruiterName: null, recruiterEmail: null, notes: null,
};

export function SaveStatus({ state }: { state: TrackerActionState }) {
  if (state.error) return <FieldError role="alert">{state.error}</FieldError>;
  if (state.saved) return <p role="status" className="text-sm text-muted-foreground">Saved</p>;
  return null;
}

export function ApplicationForm({ application, requestId, onCancel }: {
  application?: ApplicationFields & { id: string };
  requestId?: string;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<ApplicationFields>(application ?? blank);
  const [state, action, pending] = useActionState(saveApplication.bind(null, application?.id ?? null), {});
  const router = useRouter();
  const prefix = useId();
  useEffect(() => {
    if (state.applicationId) router.replace(applicationDetailPath(state.applicationId), { scroll: false });
  }, [router, state.applicationId]);
  const input = (key: keyof ApplicationFields, label: string, options: { type?: string; inputMode?: "url"; placeholder?: string; maxLength?: number; required?: boolean } = {}) => (
    <Field>
      <FieldLabel htmlFor={`${prefix}-${key}`}>{label}</FieldLabel>
      <Input id={`${prefix}-${key}`} name={key} value={values[key] ?? ""} onChange={(event) => setValues((previous) => ({ ...previous, [key]: event.target.value }))} {...options} />
    </Field>
  );

  return (
    <form action={action} className={cn("flex flex-col", onCancel ? "h-full min-h-0" : "gap-5")}>
      {requestId && <input type="hidden" name="requestId" value={requestId} />}
      <div className={cn("flex flex-col gap-5", onCancel && "min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6")}>
        {application?.jobUrl && (
          <a href={application.jobUrl} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 text-sm font-medium underline underline-offset-4">
            Open job posting <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        )}
        <FieldGroup className="gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {input("company", "Company", { required: true, maxLength: 160 })}
            {input("role", "Role", { required: true, maxLength: 160 })}
          </div>
          {input("companyWebsite", "Company website", { inputMode: "url", placeholder: "example.com", maxLength: 2048 })}
          {input("jobUrl", "Job posting URL", { type: "url", maxLength: 2048 })}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${prefix}-stage`}>Stage</FieldLabel>
              <NativeSelect id={`${prefix}-stage`} name="stage" className="w-full" value={values.stage} onChange={(event) => setValues((previous) => ({ ...previous, stage: event.target.value as ApplicationFields["stage"] }))}>
                {stages.map((stage) => <NativeSelectOption key={stage} value={stage}>{stageLabels[stage]}</NativeSelectOption>)}
              </NativeSelect>
            </Field>
            {input("appliedOn", "Date applied", { type: "date" })}
          </div>
          {input("nextAction", "Next action", { maxLength: 240 })}
          {input("followUpOn", "Follow-up date", { type: "date" })}
          <FieldSet className="gap-3">
            <FieldLegend variant="label">Recruiter contact</FieldLegend>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              {input("recruiterName", "Recruiter name", { maxLength: 160 })}
              {input("recruiterEmail", "Recruiter email", { type: "email", maxLength: 254 })}
            </FieldGroup>
          </FieldSet>
          <Field>
            <FieldLabel htmlFor={`${prefix}-notes`}>Notes</FieldLabel>
            <Textarea id={`${prefix}-notes`} name="notes" rows={3} maxLength={8000} value={values.notes ?? ""} onChange={(event) => setValues((previous) => ({ ...previous, notes: event.target.value }))} />
          </Field>
        </FieldGroup>
      </div>
      <footer className={cn(
        "flex flex-wrap items-center gap-3",
        onCancel && "flex-col items-stretch border-t bg-popover px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6",
      )}>
        <SaveStatus state={state} />
        <Button type="submit" disabled={pending} className={application ? undefined : "max-md:w-full"}>
          {pending ? "Saving…" : application ? "Save changes" : "Add application"}
        </Button>
        {onCancel && <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>Cancel</Button>}
      </footer>
    </form>
  );
}

export function InterviewForm({ applicationId, round, requestId }: { applicationId: string; round?: Interview; requestId?: string }) {
  const [state, action, pending] = useActionState(saveInterview.bind(null, applicationId, round?.id ?? null), {});
  const [values, setValues] = useState({ name: round?.name ?? "", kind: round?.kind ?? "coding", scheduledOn: round?.scheduledOn ?? "", notes: round?.notes ?? "" });
  const prefix = useId();

  return (
    <form action={action} className="flex flex-col gap-4">
      {requestId && <input type="hidden" name="requestId" value={requestId} />}
      <FieldGroup className="gap-3">
        <Field>
          <FieldLabel htmlFor={`${prefix}-name`}>Round name</FieldLabel>
          <Input id={`${prefix}-name`} name="name" required maxLength={160} value={values.name} onChange={(event) => setValues((previous) => ({ ...previous, name: event.target.value }))} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${prefix}-kind`}>Interview type</FieldLabel>
            <NativeSelect id={`${prefix}-kind`} name="kind" className="w-full" value={values.kind} onChange={(event) => setValues((previous) => ({ ...previous, kind: event.target.value as Interview["kind"] }))}>
              {interviewKinds.map((kind) => <NativeSelectOption key={kind} value={kind}>{interviewLabels[kind]}</NativeSelectOption>)}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${prefix}-date`}>Interview date</FieldLabel>
            <Input id={`${prefix}-date`} type="date" name="scheduledOn" value={values.scheduledOn} onChange={(event) => setValues((previous) => ({ ...previous, scheduledOn: event.target.value }))} />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor={`${prefix}-notes`}>Interview notes</FieldLabel>
          <Textarea id={`${prefix}-notes`} name="notes" rows={2} maxLength={8000} value={values.notes} onChange={(event) => setValues((previous) => ({ ...previous, notes: event.target.value }))} />
        </Field>
      </FieldGroup>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" disabled={pending}>{pending ? "Saving…" : round ? "Save interview" : "Add interview"}</Button>
        <SaveStatus state={state} />
      </div>
    </form>
  );
}
