"use server";

import { resumeFields } from "@bbm/tracker/resume";
import { auth, currentUser } from "@clerk/nextjs/server";

import { backendRequest } from "@/lib/backend";
import { importLinkedInResume, linkedInAccount } from "@/lib/linkedin-resume";

export async function syncResume() {
  await auth.protect();
  const user = await currentUser();
  const account = user && linkedInAccount(user);
  return user && account
    ? importLinkedInResume(user, account)
    : { notice: "Connect LinkedIn to sync your resume." };
}

export async function saveResume(payload: unknown) {
  await auth.protect();
  const parsed = resumeFields.safeParse(payload);
  if (!parsed.success) return { error: "Check the email, dates, and field lengths before saving." };

  try {
    await backendRequest("/resume", { method: "PUT", body: parsed.data }, "Resume Builder");
    return { resume: parsed.data };
  } catch {
    return { error: "Couldn’t save your resume. Please try again." };
  }
}
