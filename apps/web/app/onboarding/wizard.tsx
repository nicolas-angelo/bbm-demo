"use client";

import { IconLoader2 } from "@tabler/icons-react";
import type { Options, Profile } from "@repo/shared/tracks";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";

import { currentAnswers, personalizationFields, PersonalizationField } from "@/components/personalization-fields";
import { Button } from "@/components/ui/button";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";

import { finishOnboarding } from "./actions";

export function OnboardingWizard({
  profile,
  options,
  returnTo,
}: {
  profile: Profile | null;
  options: Options;
  returnTo: string;
}) {
  const [answers, setAnswers] = useState(() => currentAnswers(profile, options));
  const [position, setPosition] = useState(0);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const previousPosition = useRef(position);
  const step = personalizationFields[position];
  const isOptional = "optional" in step && step.optional;
  const lastStep = position === personalizationFields.length - 1;
  const skipFrameworks = step.key === "frameworks" && answers.frameworks.length === 0;

  useEffect(() => {
    if (previousPosition.current === position) return;
    previousPosition.current = position;
    stepHeading.current?.focus();
  }, [position]);

  function navigate(next: number) {
    setPosition(next);
    setError("");
  }

  function submitStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (!isOptional && answers[step.key].length === 0) {
      setError(step.kind === "radio" ? "Choose an option to continue." : "Select at least one option to continue.");
      return;
    }

    if (!lastStep) {
      navigate(position + 1);
      return;
    }

    startSaving(async () => {
      const message = await finishOnboarding(answers, returnTo);
      setError(message);
    });
  }

  return (
    <section className="flex w-full flex-1 flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
          {profile ? "Personalization" : "Set up your profile"}
        </p>
        {profile?.identity && (
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={returnTo} />}>
            Cancel
          </Button>
        )}
      </div>

      <Progress value={position + 1} max={personalizationFields.length} aria-label="Personalization progress">
        <ProgressLabel className="sr-only">Personalization progress</ProgressLabel>
        <ProgressValue>{() => `Step ${position + 1} of ${personalizationFields.length}`}</ProgressValue>
      </Progress>

      <form onSubmit={submitStep} className="flex flex-1 flex-col gap-8" aria-busy={saving}>
        <div className="flex flex-col gap-2">
          <h1 ref={stepHeading} id="step-title" tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl">
            {step.title}
          </h1>
          <p id="step-description" className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {step.description}
            {isOptional && " This step is optional."}
          </p>
        </div>

        <PersonalizationField
          key={step.key}
          field={step}
          answers={answers}
          choices={options[step.key]}
          onChange={(next) => { setAnswers(next); setError(""); }}
          labelledBy="step-title"
          describedBy="step-description"
          disabled={saving}
          error={error}
        />

        <div className="sticky bottom-0 z-10 -mx-4 mt-auto flex justify-between gap-3 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:mt-0 sm:px-0 sm:pt-5 sm:pb-0">
          <Button type="button" variant="outline" size="lg" className="min-h-11 sm:min-h-0" disabled={position === 0 || saving} onClick={() => navigate(position - 1)}>
            Back
          </Button>
          <Button type="submit" size="lg" className="min-h-11 sm:min-h-0" disabled={saving}>
            {lastStep ? saving ? "Saving…" : "Finish" : skipFrameworks ? "Skip" : "Next"}
            {saving && <IconLoader2 data-icon="inline-end" className="motion-safe:animate-spin" aria-hidden="true" />}
          </Button>
        </div>
      </form>
    </section>
  );
}
