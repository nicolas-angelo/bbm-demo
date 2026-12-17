"use client";

import type { Options, Profile } from "@repo/shared/tracks";
import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";

import { currentAnswers, personalizationFields, PersonalizationField } from "@/components/personalization-fields";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { savePersonalization } from "./actions";

type PreferencesError = { field?: keyof Profile; message: string };

export function PersonalizationSettings({ profile, options, returnTo }: { profile: Profile; options: Options; returnTo: string }) {
  const [answers, setAnswers] = useState(() => currentAnswers(profile, options));
  const [activeTab, setActiveTab] = useState<keyof Profile>("experience");
  const [error, setError] = useState<PreferencesError>();
  const [saved, setSaved] = useState(false);
  const [saving, startSaving] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaved(false);
    const missing = personalizationFields.find(field => field.kind === "radio" && !answers[field.key]);
    if (missing) {
      setActiveTab(missing.key);
      setError({ field: missing.key, message: "Choose an option before saving." });
      return;
    }

    setError(undefined);
    startSaving(async () => {
      const message = await savePersonalization(answers);
      if (message) setError({ message });
      else setSaved(true);
    });
  }

  return (
    <form onSubmit={submit} aria-busy={saving} className="flex min-w-0 flex-col gap-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="min-w-0 gap-6">
        <div className="max-w-full overflow-x-auto">
          <TabsList aria-label="Personalization sections" className="h-auto min-h-10">
            {personalizationFields.map(field => (
              <TabsTrigger key={field.key} value={field.key} className="min-h-9 px-3">{field.tab}</TabsTrigger>
            ))}
          </TabsList>
        </div>
        {personalizationFields.map(field => {
          const headingId = `personalization-${field.key}-title`;
          const descriptionId = `personalization-${field.key}-description`;
          return (
            <TabsContent key={field.key} value={field.key} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 id={headingId} className="text-lg font-semibold">{field.title}</h2>
                <p id={descriptionId} className="text-sm text-muted-foreground">{field.description}</p>
              </div>
              <PersonalizationField
                field={field}
                answers={answers}
                choices={options[field.key]}
                onChange={(next) => { setAnswers(next); setError(undefined); setSaved(false); }}
                labelledBy={headingId}
                describedBy={descriptionId}
                disabled={saving}
                error={error?.field === field.key ? error.message : undefined}
              />
            </TabsContent>
          );
        })}
      </Tabs>
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t bg-background pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:pt-5 sm:pb-0">
        <div>
          {saved && <p role="status" className="text-sm text-muted-foreground">Changes saved.</p>}
          {error && !error.field && <FieldError>{error.message}</FieldError>}
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" nativeButton={false} disabled={saving} render={<Link href={returnTo} />}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </div>
      </div>
    </form>
  );
}
