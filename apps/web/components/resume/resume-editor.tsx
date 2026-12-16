"use client";

import { mergeLinkedInProfile, type LinkedInProfile, type Resume, type ResumePosition } from "@repo/shared/resume";
import { Plus, RefreshCw } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { saveResume, syncResume } from "@/app/(dashboard)/tools/resume-builder/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { LinkedInConnect } from "./linkedin-connect";

function ResumeField({
  label, value, onChange, type = "text", maxLength, multiline = false, autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "month";
  maxLength?: number;
  multiline?: boolean;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {multiline ? (
        <Textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} maxLength={maxLength} rows={4} />
      ) : (
        <Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} maxLength={maxLength} autoComplete={autoComplete} />
      )}
    </Field>
  );
}

export function ResumeEditor({
  accountId, initialResume, initialNotice, reconnectInitially,
}: {
  accountId?: string;
  initialResume: Resume;
  initialNotice?: string;
  reconnectInitially?: boolean;
}) {
  const [resume, setResume] = useState(initialResume);
  const [notice, setNotice] = useState(initialNotice ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"sync" | "save" | null>(null);
  const [reconnect, setReconnect] = useState(Boolean(reconnectInitially));
  const [profileUrl, setProfileUrl] = useState(initialResume.linkedinProfileUrl ?? "");
  const profileUrlId = useId();
  const saveFormId = useId();
  const isResync = profileUrl.trim() ? profileUrl.trim() === resume.linkedinProfileUrl : Boolean(accountId);

  function updateProfile(field: keyof Omit<Resume, "positions">, value: string) {
    setResume((current) => ({ ...current, [field]: value }));
    setNotice("");
  }

  function updatePosition(id: string, field: keyof Omit<ResumePosition, "id">, value: string) {
    setResume((current) => ({
      ...current,
      positions: current.positions.map((position) => position.id === id ? { ...position, [field]: value } : position),
    }));
    setNotice("");
  }

  function addPosition() {
    const position = { id: crypto.randomUUID(), title: "", company: "", location: "", startMonth: "", endMonth: "", description: "" };
    setResume((current) => ({ ...current, positions: [...current.positions, position] }));
    setNotice("");
  }

  function removePosition(id: string) {
    setResume((current) => ({ ...current, positions: current.positions.filter((position) => position.id !== id) }));
    setNotice("");
  }

  async function sync(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = profileUrl.trim();
    if (!url && !accountId) {
      setError("Enter your LinkedIn profile URL.");
      return;
    }
    setBusy("sync");
    setError("");
    setNotice("");
    try {
      if (url) {
        const response = await fetch("/api/linkedin/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileUrl: url }),
        });
        const result = await response.json() as { resumeProfile?: LinkedInProfile; error?: string };
        if (!response.ok || !result.resumeProfile) {
          setError(result.error ?? "Couldn’t import the LinkedIn profile. Please try again.");
          return;
        }
        const profile = result.resumeProfile;
        setResume((current) => mergeLinkedInProfile(current, profile));
        setProfileUrl(profile.linkedinProfileUrl ?? profileUrl);
        setNotice("LinkedIn details imported. Review your draft and save.");
        return;
      }

      const result = await syncResume();
      if ("profile" in result && result.profile) {
        const profile = result.profile;
        setResume((current) => mergeLinkedInProfile(current, profile));
      }
      setReconnect("reconnect" in result && Boolean(result.reconnect));
      setNotice(result.notice);
    } catch {
      setError("Couldn’t sync your LinkedIn profile. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("save");
    setError("");
    setNotice("");
    try {
      const result = await saveResume(resume);
      if (result.resume) {
        setResume(result.resume);
        setNotice("Resume saved.");
      } else {
        setError(result.error);
      }
    } catch {
      setError("Couldn’t save your resume. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Resume Builder</h1>
        <Button type="submit" form={saveFormId} disabled={busy !== null}>
          {busy === "save" ? "Saving…" : "Save resume"}
        </Button>
      </header>
      <Card>
        <CardHeader><CardTitle><h2>LinkedIn</h2></CardTitle></CardHeader>
        <CardContent>
          <form className="flex flex-col gap-3" onSubmit={sync} aria-busy={busy === "sync"}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={profileUrlId}>LinkedIn profile URL</FieldLabel>
                <Input
                  id={profileUrlId}
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://www.linkedin.com/in/your-profile"
                  value={profileUrl}
                  required={!accountId}
                  maxLength={2048}
                  disabled={busy !== null}
                  onChange={(event) => setProfileUrl(event.target.value)}
                />
              </Field>
            </FieldGroup>
            <div className="flex flex-wrap items-start gap-2">
              <Button type="submit" variant="outline" disabled={busy !== null}>
                <RefreshCw data-icon="inline-start" aria-hidden="true" />
                {busy === "sync" ? "Importing…" : isResync ? "Resync from LinkedIn" : "Import from LinkedIn"}
              </Button>
              {(!accountId || reconnect) && <LinkedInConnect accountId={accountId} disabled={busy !== null} />}
            </div>
          </form>
        </CardContent>
      </Card>
      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <form id={saveFormId} onSubmit={save} aria-busy={busy === "save"}>
        <fieldset disabled={busy !== null} className="flex min-w-0 flex-col gap-6">
          <legend className="sr-only">Resume details</legend>
          <Card>
            <CardHeader><CardTitle><h2>Profile</h2></CardTitle></CardHeader>
            <CardContent>
              <FieldGroup>
                <FieldGroup className="sm:grid sm:grid-cols-2">
                  <ResumeField label="Full name" value={resume.fullName} onChange={(value) => updateProfile("fullName", value)} maxLength={200} autoComplete="name" />
                  <ResumeField label="Email" type="email" value={resume.email} onChange={(value) => updateProfile("email", value)} maxLength={254} autoComplete="email" />
                </FieldGroup>
                <ResumeField label="Headline" value={resume.headline} onChange={(value) => updateProfile("headline", value)} maxLength={250} />
                <ResumeField label="Bio" value={resume.bio} onChange={(value) => updateProfile("bio", value)} maxLength={5000} multiline />
              </FieldGroup>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle><h2>Work history</h2></CardTitle>
                <Button type="button" size="sm" variant="outline" onClick={addPosition} disabled={resume.positions.length >= 50}>
                  <Plus data-icon="inline-start" aria-hidden="true" /> Add position
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              {resume.positions.length === 0 && <p className="text-sm text-muted-foreground">Add a position to describe your experience.</p>}
              {resume.positions.map((position, index) => (
                <FieldGroup key={position.id} className="border-t pt-4" aria-label={position.title || `Position ${index + 1}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium">{position.title || `Position ${index + 1}`}</h3>
                    <Button type="button" size="sm" variant="ghost" onClick={() => removePosition(position.id)} aria-label={`Remove position ${index + 1}`}>
                      Remove
                    </Button>
                  </div>
                  <FieldGroup className="sm:grid sm:grid-cols-2">
                    <ResumeField label="Job title" value={position.title} onChange={(value) => updatePosition(position.id, "title", value)} maxLength={200} />
                    <ResumeField label="Company" value={position.company} onChange={(value) => updatePosition(position.id, "company", value)} maxLength={200} />
                    <ResumeField label="Location" value={position.location} onChange={(value) => updatePosition(position.id, "location", value)} maxLength={200} />
                  </FieldGroup>
                  <FieldGroup className="sm:grid sm:grid-cols-2">
                    <ResumeField label="Start month" type="month" value={position.startMonth} onChange={(value) => updatePosition(position.id, "startMonth", value)} />
                    <ResumeField label="End month (leave blank if current)" type="month" value={position.endMonth} onChange={(value) => updatePosition(position.id, "endMonth", value)} />
                  </FieldGroup>
                  <ResumeField label="Description" value={position.description} onChange={(value) => updatePosition(position.id, "description", value)} maxLength={4000} multiline />
                </FieldGroup>
              ))}
            </CardContent>
          </Card>
        </fieldset>
      </form>
    </main>
  );
}
