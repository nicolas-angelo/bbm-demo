"use client";

import {
  IconArrowLeft,
  IconArrowRight,
  IconBrowser,
  IconCheck,
  IconCloud,
  IconCode,
  IconCompass,
  IconDeviceDesktopAnalytics,
  IconLayoutGrid,
  IconLoader2,
  IconPlus,
  IconRobot,
  IconRocket,
  IconServer,
  IconShield,
  IconSpeakerphone,
} from "@tabler/icons-react";
import type { Options, Profile } from "@repo/shared/tracks";
import { cn } from "cn";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { finishOnboarding } from "./actions";

const steps = [
  {
    key: "experience",
    title: "How much engineering experience do you have?",
    description: "Choose the level that best reflects where you are today.",
    kind: "radio",
  },
  {
    key: "identity",
    title: "What kind of engineer do you want to be?",
    description: "Pick the role that best matches the work you do or want to do.",
    kind: "radio",
  },
  {
    key: "languages",
    title: "What programming languages do you know?",
    description: "Choose all the languages you’re comfortable using.",
    kind: "search",
    placeholder: "Search languages",
    exclusiveOption: "no-language",
  },
  {
    key: "frameworks",
    title: "What frameworks do you know?",
    description: "Choose all the frameworks you’re comfortable using.",
    kind: "search",
    placeholder: "Search frameworks",
    exclusiveOption: "no-framework",
  },
  {
    key: "proficiency",
    title: "How comfortable are you with coding agents?",
    description: "Choose the level that matches how you use tools like Codex or Claude Code.",
    kind: "radio",
  },
  {
    key: "interests",
    title: "What specialized topics interest you?",
    description: "Select any topics you’d like to explore.",
    kind: "chips",
  },
  {
    key: "goals",
    title: "What are your learning goals?",
    description: "Choose what you want to work toward.",
    kind: "chips",
  },
] as const;

const identityIcons: Record<string, typeof IconCompass> = {
  frontend: IconBrowser,
  backend: IconServer,
  fullstack: IconLayoutGrid,
  platform: IconCloud,
  product: IconDeviceDesktopAnalytics,
  ai: IconRobot,
  fde: IconCode,
  security: IconShield,
  devrel: IconSpeakerphone,
  founding: IconRocket,
  exploring: IconCompass,
};

const emptyProfile: Profile = {
  experience: "",
  identity: "",
  languages: [],
  frameworks: [],
  proficiency: "",
  interests: [],
  goals: [],
};

type Choice = Options[keyof Profile][number];

function currentAnswers(profile: Profile, options: Options): Profile {
  const currentChoice = (id: string, choices: Choice[]) => choices.some((choice) => choice.id === id) ? id : "";
  const currentChoices = (ids: string[], choices: Choice[]) => ids.filter((id) => currentChoice(id, choices));

  return {
    experience: currentChoice(profile.experience, options.experience),
    identity: currentChoice(profile.identity, options.identity),
    languages: currentChoices(profile.languages, options.languages),
    frameworks: currentChoices(profile.frameworks, options.frameworks),
    proficiency: currentChoice(profile.proficiency, options.proficiency),
    interests: currentChoices(profile.interests, options.interests),
    goals: currentChoices(profile.goals, options.goals),
  };
}

function Multiselect({
  choices,
  selected,
  onChange,
  placeholder,
  exclusiveOption,
  invalid,
}: {
  choices: Choice[];
  selected: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  exclusiveOption: string;
  invalid: boolean;
}) {
  const anchor = useComboboxAnchor();
  const labels = new Map(choices.map(({ id, label }) => [id, label]));
  const labelFor = (id: string) => labels.get(id) ?? id;

  function updateSelection(ids: string[]) {
    if (!ids.includes(exclusiveOption)) {
      onChange(ids);
    } else if (selected.includes(exclusiveOption)) {
      onChange(ids.filter((id) => id !== exclusiveOption));
    } else {
      onChange([exclusiveOption]);
    }
  }

  return (
    <Combobox
      multiple
      items={choices.map(({ id }) => id)}
      value={selected}
      itemToStringLabel={labelFor}
      onValueChange={updateSelection}
    >
      <ComboboxChips ref={anchor} className="min-h-11 gap-2 py-1.5">
        <ComboboxValue>
          {selected.map((id) => <ComboboxChip key={id}>{labelFor(id)}</ComboboxChip>)}
        </ComboboxValue>
        <ComboboxChipsInput
          aria-label={placeholder}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "step-error" : undefined}
          placeholder={placeholder}
        />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No matches found.</ComboboxEmpty>
        <ComboboxList>
          {(id: string) => <ComboboxItem key={id} value={id}>{labelFor(id)}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export function OnboardingWizard({
  profile,
  options,
  returnTo,
}: {
  profile: Profile | null;
  options: Options;
  returnTo: string;
}) {
  const [answers, setAnswers] = useState(() => profile ? currentAnswers(profile, options) : emptyProfile);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const previousPosition = useRef(position);
  const step = steps[position];
  const choices = options[step.key];
  const isOptional = step.kind === "chips";
  const lastStep = position === steps.length - 1;

  useEffect(() => {
    if (previousPosition.current === position) return;
    previousPosition.current = position;
    stepHeading.current?.focus();
  }, [position]);

  function updateAnswer<Key extends keyof Profile>(key: Key, value: Profile[Key]) {
    setAnswers((previous) => ({ ...previous, [key]: value }));
    setError("");
  }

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
    <section className="flex w-full flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-xs font-medium tracking-widest text-muted-foreground uppercase">
          {profile ? "Personalization" : "Set up your profile"}
        </p>
        {profile && (
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={returnTo} />}>
            Cancel
          </Button>
        )}
      </div>

      <Progress value={position + 1} max={steps.length} aria-label="Personalization progress">
        <ProgressLabel className="sr-only">Personalization progress</ProgressLabel>
        <ProgressValue>{() => `Step ${position + 1} of ${steps.length}`}</ProgressValue>
      </Progress>

      <form onSubmit={submitStep} className="flex flex-col gap-8" aria-busy={saving}>
        <div className="flex flex-col gap-2">
          <h1 ref={stepHeading} id="step-title" tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl">
            {step.title}
          </h1>
          <p id="step-description" className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {step.description}
            {isOptional && " This step is optional."}
          </p>
        </div>

        <FieldGroup>
          <FieldSet key={step.key} disabled={saving} aria-describedby="step-description">
            <FieldLegend className="sr-only">{step.title}</FieldLegend>
            {step.kind === "radio" && (
              <RadioGroup
                value={answers[step.key]}
                onValueChange={(value: string) => updateAnswer(step.key, value)}
                aria-labelledby="step-title"
                aria-invalid={!!error || undefined}
                aria-describedby={error ? "step-error" : undefined}
                className={cn(step.key === "identity" && "sm:grid-cols-2")}
              >
                {choices.map(({ id, label }) => {
                  const Icon = identityIcons[id] ?? IconCompass;
                  const optionId = `${step.key}-${id}`;
                  const radio = <RadioGroupItem id={optionId} value={id} aria-invalid={!!error || undefined} />;
                  if (step.key === "identity") {
                    return (
                      <FieldLabel key={id} htmlFor={optionId} className="cursor-pointer">
                        <Field orientation="horizontal" data-invalid={!!error || undefined} className="min-h-13 gap-3">
                          <Icon className="size-4 shrink-0" aria-hidden="true" />
                          <FieldTitle className="flex-1">{label}</FieldTitle>
                          {radio}
                        </Field>
                      </FieldLabel>
                    );
                  }
                  return (
                    <Field key={id} orientation="horizontal" data-invalid={!!error || undefined}>
                      {radio}
                      <FieldLabel htmlFor={optionId} className="min-h-9 cursor-pointer items-center">{label}</FieldLabel>
                    </Field>
                  );
                })}
              </RadioGroup>
            )}
            {step.kind === "search" && (
              <Field data-invalid={!!error || undefined}>
                <Multiselect
                  choices={choices}
                  selected={answers[step.key]}
                  onChange={(value) => updateAnswer(step.key, value)}
                  placeholder={step.placeholder}
                  exclusiveOption={step.exclusiveOption}
                  invalid={!!error}
                />
              </Field>
            )}
            {step.kind === "chips" && (
              <Field className="flex-row flex-wrap *:w-auto">
                {choices.map(({ id, label }) => {
                  const selected = answers[step.key].includes(id);
                  const Icon = selected ? IconCheck : IconPlus;
                  return (
                    <Button
                      key={id}
                      type="button"
                      variant={selected ? "default" : "outline"}
                      size="lg"
                      aria-pressed={selected}
                      className="h-auto min-h-9 max-w-full shrink text-wrap text-left"
                      onClick={() => updateAnswer(
                        step.key,
                        selected ? answers[step.key].filter((value) => value !== id) : [...answers[step.key], id],
                      )}
                    >
                      <Icon data-icon="inline-start" aria-hidden="true" />
                      {label}
                    </Button>
                  );
                })}
              </Field>
            )}
            <FieldError id="step-error">{error}</FieldError>
          </FieldSet>
        </FieldGroup>

        <div className="flex justify-between gap-3 border-t pt-5">
          <Button type="button" variant="outline" size="lg" disabled={position === 0 || saving} onClick={() => navigate(position - 1)}>
            <IconArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back
          </Button>
          <Button type="submit" size="lg" disabled={saving}>
            {lastStep ? saving ? "Saving…" : "Finish" : "Next"}
            {saving ? (
              <IconLoader2 data-icon="inline-end" className="motion-safe:animate-spin" aria-hidden="true" />
            ) : lastStep ? (
              <IconCheck data-icon="inline-end" aria-hidden="true" />
            ) : (
              <IconArrowRight data-icon="inline-end" aria-hidden="true" />
            )}
          </Button>
        </div>
      </form>
    </section>
  );
}
