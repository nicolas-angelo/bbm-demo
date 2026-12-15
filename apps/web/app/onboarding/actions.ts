"use server";

import type { Profile } from "@repo/shared/tracks";
import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";

import { BackendError } from "@/lib/backend";
import { safeOnboardingReturnTo } from "@/lib/onboarding";
import { saveTracksProfile } from "@/lib/profile";

export async function finishOnboarding(profile: Profile, returnTo: string): Promise<string> {
  try {
    await saveTracksProfile(profile);
  } catch (error) {
    if (!(error instanceof BackendError)) throw error;
    if (error.status >= 400 && error.status < 500) return error.message;
    return "Your preferences couldn’t be saved. Try again.";
  }

  refresh();
  redirect(safeOnboardingReturnTo(returnTo), RedirectType.replace);
}
