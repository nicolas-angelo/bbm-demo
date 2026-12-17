"use client";

import {
  IconBrowser,
  IconCheck,
  IconCloud,
  IconCode,
  IconCompass,
  IconDeviceDesktopAnalytics,
  IconDatabase,
  IconLayoutGrid,
  IconSearch,
  IconRobot,
  IconRocket,
  IconServer,
  IconShield,
  IconSpeakerphone,
  IconX,
} from "@tabler/icons-react";
import AiSdk from "@thesvg/react/aisdk";
import Angular from "@thesvg/react/angular";
import C from "@thesvg/react/c";
import CPlusPlus from "@thesvg/react/cplusplus";
import CSharp from "@thesvg/react/csharp";
import Django from "@thesvg/react/django";
import Dotnet from "@thesvg/react/dotnet";
import Elixir from "@thesvg/react/elixir";
import Express from "@thesvg/react/express";
import FastAPI from "@thesvg/react/fastapi";
import Flask from "@thesvg/react/flask";
import Go from "@thesvg/react/go";
import Hono from "@thesvg/react/hono";
import Java from "@thesvg/react/java";
import JavaScript from "@thesvg/react/javascript";
import Kotlin from "@thesvg/react/kotlin";
import LangChain from "@thesvg/react/langchain";
import Laravel from "@thesvg/react/laravel";
import NestJS from "@thesvg/react/nestjs";
import Nextjs from "@thesvg/react/nextjs";
import Php from "@thesvg/react/php";
import Python from "@thesvg/react/python";
import RubyOnRails from "@thesvg/react/ruby-on-rails";
import ReactLogo from "@thesvg/react/react";
import Ruby from "@thesvg/react/ruby";
import Rust from "@thesvg/react/rust";
import Scala from "@thesvg/react/scala";
import Spring from "@thesvg/react/spring";
import Svelte from "@thesvg/react/svelte";
import Swift from "@thesvg/react/swift";
import TypeScript from "@thesvg/react/typescript";
import Vue from "@thesvg/react/vue";
import type { Options, Profile } from "@repo/shared/tracks";
import { cn } from "cn";
import { useId, useRef, useState, type ComponentType, type SVGProps } from "react";

import { Badge } from "@/components/ui/badge";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export const personalizationFields = [
  {
    key: "experience",
    tab: "Experience",
    title: "How much engineering experience do you have?",
    description: "Choose the level that best reflects where you are today.",
    kind: "radio",
  },
  {
    key: "identity",
    tab: "Role",
    title: "What kind of engineer are you?",
    description: "Choose the role that best describes the work you do today.",
    kind: "radio",
  },
  {
    key: "languages",
    tab: "Languages",
    title: "What programming languages do you know?",
    description: "Choose all the languages you’re comfortable using.",
    kind: "multi",
    placeholder: "Search languages",
    optional: true,
  },
  {
    key: "frameworks",
    tab: "Frameworks",
    title: "What frameworks do you know?",
    description: "Choose all the frameworks you’re comfortable using.",
    kind: "multi",
    placeholder: "Search frameworks",
    optional: true,
  },
  {
    key: "proficiency",
    tab: "Coding agents",
    title: "How comfortable are you with coding agents?",
    description: "Choose the level that matches how you use tools like Codex or Claude Code.",
    kind: "radio",
  },
  {
    key: "interests",
    tab: "Interests",
    title: "What specialized topics interest you?",
    description: "Select any topics you’d like to explore.",
    kind: "multi",
    showIcons: true,
    optional: true,
  },
  {
    key: "goals",
    tab: "Goals",
    title: "What are your goals?",
    description: "Choose what you want to work toward.",
    kind: "multi",
    optional: true,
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

const technologyLogos: Partial<Record<string, ComponentType<SVGProps<SVGSVGElement>>>> = {
  "ai-sdk": AiSdk,
  angular: Angular,
  c: C,
  cpp: CPlusPlus,
  csharp: CSharp,
  django: Django,
  dotnet: Dotnet,
  elixir: Elixir,
  express: (props) => <Express variant="mono" {...props} />,
  fastapi: FastAPI,
  flask: (props) => <Flask variant="mono" {...props} />,
  go: Go,
  hono: Hono,
  java: Java,
  javascript: JavaScript,
  kotlin: Kotlin,
  langchain: (props) => <LangChain variant="mono" {...props} />,
  laravel: Laravel,
  nestjs: NestJS,
  nextjs: Nextjs,
  php: Php,
  python: Python,
  rails: RubyOnRails,
  react: ReactLogo,
  ruby: Ruby,
  rust: (props) => <Rust variant="mono" {...props} />,
  scala: Scala,
  spring: Spring,
  svelte: Svelte,
  swift: Swift,
  typescript: TypeScript,
  vue: Vue,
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

export function currentAnswers(profile: Profile | null, options: Options): Profile {
  if (!profile) return emptyProfile;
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
  showIcons,
  invalid,
  labelledBy,
  errorId,
}: {
  choices: Choice[];
  selected: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  showIcons?: boolean;
  invalid: boolean;
  labelledBy: string;
  errorId: string;
}) {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const availableChoices = placeholder ? choices.filter(({ id }) => !selected.includes(id)) : choices;
  const visibleChoices = availableChoices.filter(({ label }) => label.toLowerCase().includes(term));
  const selectedChoices = choices.filter(({ id }) => selected.includes(id));

  return (
    <div className="flex flex-col gap-4">
      {placeholder && (
        <InputGroup className="h-auto min-h-11">
          {selectedChoices.length > 0 ? (
            <InputGroupAddon align="block-start" className="flex-wrap gap-1.5">
              {selectedChoices.map(({ id, label }) => (
                <Badge
                  key={id}
                  variant="secondary"
                  className="h-auto min-h-8 max-w-full gap-1.5 bg-primary/20 px-2.5 whitespace-normal hover:bg-primary/30"
                  render={<button type="button" />}
                  aria-label={`Remove ${label}`}
                  onClick={() => {
                    onChange(selected.filter((value) => value !== id));
                    searchInput.current?.focus();
                  }}
                >
                  <span className="min-w-0 wrap-anywhere">{label}</span>
                  <IconX aria-hidden="true" className="shrink-0" />
                </Badge>
              ))}
            </InputGroupAddon>
          ) : (
            <InputGroupAddon><IconSearch aria-hidden="true" /></InputGroupAddon>
          )}
          <InputGroupInput
            ref={searchInput}
            className="min-h-11"
            type="search"
            autoComplete="off"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
        </InputGroup>
      )}
      {visibleChoices.length > 0 ? (
        <ToggleGroup
          multiple
          value={selected}
          onValueChange={(value, { event }) => {
            onChange(value);
            if (event instanceof MouseEvent && event.detail === 0) {
              searchInput.current?.focus();
            }
          }}
          aria-labelledby={labelledBy}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className="w-full flex-wrap gap-x-2 gap-y-0"
        >
          {visibleChoices.map(({ id, label }) => {
            const Logo = technologyLogos[id];
            const Icon = id === "sql" ? IconDatabase : showIcons ? identityIcons[id] : undefined;
            return (
              <ToggleGroupItem
                key={id}
                value={id}
                className="group/choice h-auto min-h-11 max-w-full rounded-full p-0 touch-manipulation hover:bg-transparent aria-pressed:bg-transparent data-[state=on]:bg-transparent"
              >
                <Badge
                  variant="secondary"
                  className="h-auto min-h-8 max-w-full gap-1.5 bg-muted/60 px-2.5 py-1.5 text-xs/4 whitespace-normal group-hover/choice:bg-muted group-aria-pressed/choice:bg-primary/20 group-aria-pressed/choice:text-foreground"
                >
                  {Logo && <Logo aria-hidden="true" className="shrink-0" />}
                  {Icon && <Icon aria-hidden="true" className="shrink-0" />}
                  <span className="min-w-0 wrap-anywhere">{label}</span>
                  <IconCheck aria-hidden="true" className="invisible shrink-0 group-aria-pressed/choice:visible" />
                </Badge>
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      ) : (
        <p role="status" className="text-sm text-muted-foreground">
          {availableChoices.length ? "No matches. Try another search." : "All options selected."}
        </p>
      )}
      <p role="status" className="text-sm text-muted-foreground">{selected.length} selected</p>
    </div>
  );
}

export function PersonalizationField({ field, answers, choices, onChange, labelledBy, describedBy, disabled, error }: {
  field: (typeof personalizationFields)[number];
  answers: Profile;
  choices: Choice[];
  onChange: (answers: Profile) => void;
  labelledBy: string;
  describedBy: string;
  disabled: boolean;
  error?: string;
}) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <FieldGroup>
      <FieldSet disabled={disabled} aria-describedby={describedBy}>
        <FieldLegend className="sr-only">{field.title}</FieldLegend>
        {field.kind === "radio" ? (
          <RadioGroup
            value={answers[field.key]}
            onValueChange={(value: string) => onChange({ ...answers, [field.key]: value })}
            aria-labelledby={labelledBy}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(field.key === "identity" && "sm:grid-cols-2")}
          >
            {choices.map(({ id: choiceId, label }) => {
              const Icon = identityIcons[choiceId] ?? IconCompass;
              const optionId = `${id}-${choiceId}`;
              return (
                <FieldLabel key={choiceId} htmlFor={optionId} className="cursor-pointer">
                  <Field orientation="horizontal" data-invalid={!!error || undefined} className="min-h-13 gap-3">
                    {field.key === "identity" && <Icon className="size-4 shrink-0" aria-hidden="true" />}
                    <FieldTitle className="flex-1">{label}</FieldTitle>
                    <RadioGroupItem id={optionId} value={choiceId} aria-invalid={!!error || undefined} />
                  </Field>
                </FieldLabel>
              );
            })}
          </RadioGroup>
        ) : (
          <Field data-invalid={!!error || undefined}>
            <Multiselect
              choices={choices}
              selected={answers[field.key]}
              onChange={(value) => onChange({ ...answers, [field.key]: value })}
              placeholder={"placeholder" in field ? field.placeholder : undefined}
              showIcons={"showIcons" in field && field.showIcons}
              invalid={!!error}
              labelledBy={labelledBy}
              errorId={errorId}
            />
          </Field>
        )}
        <FieldError id={errorId}>{error}</FieldError>
      </FieldSet>
    </FieldGroup>
  );
}
