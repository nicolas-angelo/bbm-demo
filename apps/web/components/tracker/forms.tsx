"use client";

import { interviewKinds, interviewLabels, stageLabels, stages, type ApplicationFields, type Interview } from "@repo/shared";
import { Scroll } from "@silk-hq/components";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useState, type FormEvent, type ReactNode } from "react";

import { saveApplication, saveInterview, type TrackerActionState } from "@/app/(dashboard)/jobs/tracker/actions";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { SheetFooter } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const applicationSteps = [
  { value: "company", label: "Company" },
  { value: "application", label: "Application" },
  { value: "interviews", label: "Interviews" },
] as const;

function ApplicationPanelBody({ children, inSheet, mobile }: {
  children: ReactNode;
  inSheet: boolean;
  mobile: boolean;
}) {
  if (mobile) {
    return (
      <Scroll.Root className="flex h-full min-h-0">
        <Scroll.View className="h-full min-h-0 w-full">
          <Scroll.Content className="w-full px-4 py-5">{children}</Scroll.Content>
        </Scroll.View>
      </Scroll.Root>
    );
  }

  return <div className={cn(inSheet && "h-full overflow-y-auto px-4 py-5 sm:px-6")}>{children}</div>;
}

export function ApplicationForm({ application, requestId, onCancel, interviews, mobile = false }: {
  application?: ApplicationFields & { id: string };
  requestId?: string;
  onCancel?: () => void;
  interviews?: ReactNode;
  mobile?: boolean;
}) {
  const [values, setValues] = useState<ApplicationFields>(application ?? blank);
  const [state, action, pending] = useActionState(saveApplication.bind(null, application?.id ?? null), {});
  const [step, setStep] = useState(application ? 1 : 0);
  const [furthestStep, setFurthestStep] = useState(0);
  const router = useRouter();
  const formId = useId();
  const inSheet = Boolean(onCancel);
  const Footer = inSheet ? SheetFooter : "footer";
  const isLastStep = step === applicationSteps.length - 1;
  const busy = pending || Boolean(state.applicationId);

  useEffect(() => {
    if (state.applicationId) router.replace(applicationDetailPath(state.applicationId), { scroll: false });
  }, [router, state.applicationId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    if (busy) {
      event.preventDefault();
      return;
    }

    const panels = application || isLastStep ? [0, 1] : [step];
    for (const panel of panels) {
      const invalid = form.parentElement?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        `[data-application-step="${panel}"] [form="${formId}"]:invalid`,
      );
      if (invalid) {
        event.preventDefault();
        setStep(panel);
        requestAnimationFrame(() => invalid.reportValidity());
        return;
      }
    }

    if (!application && !isLastStep) {
      event.preventDefault();
      setStep(step + 1);
      setFurthestStep(Math.max(furthestStep, step + 1));
    }
  }

  const input = (key: keyof ApplicationFields, label: string, options: { type?: string; inputMode?: "url"; placeholder?: string; maxLength?: number; required?: boolean } = {}) => (
    <Field>
      <FieldLabel htmlFor={`${formId}-${key}`}>{label}</FieldLabel>
      <Input id={`${formId}-${key}`} form={formId} name={key} value={values[key] ?? ""} onChange={(event) => setValues((previous) => ({ ...previous, [key]: event.target.value }))} {...options} />
    </Field>
  );

  return (
    <div className={cn("flex flex-col", inSheet && "min-h-0 flex-1")}>
      <form id={formId} action={action} onSubmit={handleSubmit} noValidate>
        {requestId && <input type="hidden" name="requestId" value={requestId} />}
      </form>
      <Tabs
        value={applicationSteps[step].value}
        onValueChange={(value) => {
          const next = applicationSteps.findIndex((item) => item.value === value);
          if (next >= 0) setStep(next);
        }}
        className={cn("gap-0", inSheet && "min-h-0 flex-1")}
      >
        <div className={cn("shrink-0 py-4", inSheet && "border-b px-4 sm:px-6")}>
          <TabsList aria-label={application ? "Application details" : "Application steps"} className="grid w-full grid-cols-3 md:w-80">
            {applicationSteps.map(({ value, label }, index) => (
              <TabsTrigger key={value} value={value} disabled={busy || (!application && index > furthestStep)}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="company" keepMounted data-application-step="0" className="min-h-0">
          <ApplicationPanelBody inSheet={inSheet} mobile={mobile}>
            <FieldGroup className="gap-4">
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                {input("company", "Company", { required: true, maxLength: 160 })}
                {input("role", "Role", { required: true, maxLength: 160 })}
              </FieldGroup>
              {input("companyWebsite", "Company website", { inputMode: "url", placeholder: "example.com", maxLength: 2048 })}
              <FieldSet className="gap-3">
                <FieldLegend variant="label">Recruiter contact</FieldLegend>
                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                  {input("recruiterName", "Recruiter name", { maxLength: 160 })}
                  {input("recruiterEmail", "Recruiter email", { type: "email", maxLength: 254 })}
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </ApplicationPanelBody>
        </TabsContent>
        <TabsContent value="application" keepMounted data-application-step="1" className="min-h-0">
          <ApplicationPanelBody inSheet={inSheet} mobile={mobile}>
            <FieldGroup className="gap-4">
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor={`${formId}-stage`}>Stage</FieldLabel>
                  <NativeSelect id={`${formId}-stage`} form={formId} name="stage" className="w-full" value={values.stage} onChange={(event) => setValues((previous) => ({ ...previous, stage: event.target.value as ApplicationFields["stage"] }))}>
                    {stages.map((stage) => <NativeSelectOption key={stage} value={stage}>{stageLabels[stage]}</NativeSelectOption>)}
                  </NativeSelect>
                </Field>
                {input("appliedOn", "Date applied", { type: "date" })}
              </FieldGroup>
              {input("nextAction", "Next action", { maxLength: 240 })}
              {input("followUpOn", "Follow-up date", { type: "date" })}
              {input("jobUrl", "Job posting URL", { type: "url", maxLength: 2048 })}
              {application?.jobUrl && (
                <a href={application.jobUrl} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 text-sm font-medium underline underline-offset-4">
                  Open job posting <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              )}
              <Field>
                <FieldLabel htmlFor={`${formId}-notes`}>Notes</FieldLabel>
                <Textarea id={`${formId}-notes`} form={formId} name="notes" rows={3} maxLength={8000} value={values.notes ?? ""} onChange={(event) => setValues((previous) => ({ ...previous, notes: event.target.value }))} />
              </Field>
            </FieldGroup>
          </ApplicationPanelBody>
        </TabsContent>
        <TabsContent value="interviews" keepMounted className="min-h-0">
          <ApplicationPanelBody inSheet={inSheet} mobile={mobile}>
            {interviews ?? (
              <div className="flex flex-col gap-2">
                <h2 className="text-base font-medium">Interview rounds</h2>
                <p className="text-muted-foreground">You can record interview rounds after adding this application.</p>
              </div>
            )}
          </ApplicationPanelBody>
        </TabsContent>
      </Tabs>
      {(!application || !isLastStep) && (
        <Footer className={inSheet
          ? "shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6"
          : "flex shrink-0 flex-wrap items-center gap-3 pt-5"}
        >
          {(application || isLastStep) && <SaveStatus state={state} />}
          <Button type="submit" form={formId} disabled={busy}>
            {busy ? "Saving…" : application ? "Save changes" : isLastStep ? "Add application" : "Next"}
          </Button>
          {onCancel && (
            <div className="flex gap-3">
              {!application && step > 0 && <Button type="button" variant="outline" className="flex-1" disabled={busy} onClick={() => setStep(step - 1)}>Back</Button>}
              <Button type="button" variant="outline" className="flex-1" disabled={busy} onClick={onCancel}>Cancel</Button>
            </div>
          )}
        </Footer>
      )}
    </div>
  );
}

export function InterviewForm({ applicationId, round, requestId, children }: {
  applicationId: string;
  round?: Interview;
  requestId?: string;
  children?: ReactNode;
}) {
  const [state, action, pending] = useActionState(saveInterview.bind(null, applicationId, round?.id ?? null), {});
  const [values, setValues] = useState({ name: round?.name ?? "", kind: round?.kind ?? "coding", scheduledOn: round?.scheduledOn ?? "", notes: round?.notes ?? "" });
  const prefix = useId();

  return (
    <form action={action} className="flex w-full flex-col">
      {requestId && <input type="hidden" name="requestId" value={requestId} />}
      <CardContent className="flex flex-col gap-3 px-4 pb-4">
        {children}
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
      </CardContent>
      <CardFooter className="w-full flex-wrap gap-3 px-4 py-3">
        <Button type="submit" variant={round ? "outline" : "default"} className={cn(!round && "max-md:w-full")} disabled={pending}>
          {pending ? "Saving…" : round ? "Save interview" : "Add interview"}
        </Button>
        <SaveStatus state={state} />
      </CardFooter>
    </form>
  );
}
