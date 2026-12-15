"use server";

import { applicationFields, interviewFields, newApplication, newInterview, trackerId } from "@repo/shared";
import { revalidatePath } from "next/cache";

import { BackendError } from "@/lib/backend";
import { getJobPosting } from "@/lib/learning";
import { applicationDetailPath, navigation } from "@/lib/navigation";
import { TrackerError, trackerRequest } from "@/lib/tracker";

export type TrackerActionState = { error?: string; saved?: boolean; applicationId?: string };

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function application(form: FormData) {
  return {
    company: field(form, "company"),
    companyWebsite: field(form, "companyWebsite") || null,
    role: field(form, "role"),
    stage: field(form, "stage"),
    jobUrl: field(form, "jobUrl") || null,
    appliedOn: field(form, "appliedOn") || null,
    followUpOn: field(form, "followUpOn") || null,
    nextAction: field(form, "nextAction") || null,
    recruiterName: field(form, "recruiterName") || null,
    recruiterEmail: field(form, "recruiterEmail") || null,
    notes: field(form, "notes") || null,
  };
}

function getError(error: unknown): TrackerActionState {
  if (error instanceof TrackerError) return { error: error.message };
  throw error;
}

function refreshTracker() {
  revalidatePath(navigation.tracker.href);
  revalidatePath("/jobs");
  revalidatePath("/");
}

export async function saveApplication(id: string | null, _previous: TrackerActionState, form: FormData): Promise<TrackerActionState> {
  if (id) {
    const parsed = applicationFields.safeParse(application(form));
    if (!parsed.success || !trackerId.safeParse(id).success) return { error: "Check the application fields and try again." };
    try {
      await trackerRequest(`/${id}`, { method: "PUT", body: parsed.data });
    } catch (error) {
      return getError(error);
    }
    revalidatePath(applicationDetailPath(id));
    refreshTracker();
    return { saved: true };
  }
  const parsed = newApplication.safeParse({ ...application(form), id: field(form, "requestId"), postingId: null });
  if (!parsed.success) return { error: "Check the application fields and try again." };
  let result: { id: string };
  try {
    result = await trackerRequest<{ id: string }>("", { method: "POST", body: parsed.data });
  } catch (error) {
    return getError(error);
  }
  refreshTracker();
  return { applicationId: result.id };
}

export async function trackPosting(postingId: string): Promise<TrackerActionState> {
  let result: { id: string };
  try {
    const job = await getJobPosting(postingId);
    if (!job) return { error: "Job posting not found." };
    result = await trackerRequest<{ id: string }>("", {
      method: "POST",
      body: {
        id: crypto.randomUUID(), postingId, company: job.company, role: job.title, stage: "saved",
        jobUrl: null, appliedOn: null, followUpOn: null, nextAction: null,
        recruiterName: null, recruiterEmail: null, notes: null,
      },
    });
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    return getError(error);
  }
  refreshTracker();
  return { applicationId: result.id };
}

export async function saveInterview(applicationId: string, interviewId: string | null, _previous: TrackerActionState, form: FormData): Promise<TrackerActionState> {
  const values = {
    name: field(form, "name"),
    kind: field(form, "kind"),
    scheduledOn: field(form, "scheduledOn") || null,
    notes: field(form, "notes") || null,
  };
  const path = `/${encodeURIComponent(applicationId)}/interviews`;
  const parsed = interviewId ? interviewFields.safeParse(values) : newInterview.safeParse({ ...values, id: field(form, "requestId") });
  if (!parsed.success || !trackerId.safeParse(applicationId).success || (interviewId && !trackerId.safeParse(interviewId).success)) {
    return { error: "Check the interview fields and try again." };
  }
  try {
    await trackerRequest(interviewId ? `${path}/${interviewId}` : path, { method: interviewId ? "PUT" : "POST", body: parsed.data });
  } catch (error) {
    return getError(error);
  }
  revalidatePath(navigation.tracker.href);
  revalidatePath(applicationDetailPath(applicationId));
  return { saved: true };
}
