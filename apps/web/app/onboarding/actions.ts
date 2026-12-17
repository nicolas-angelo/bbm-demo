"use server";

import type { Profile } from "@repo/shared/tracks";
import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";

import { safeOnboardingReturnTo } from "@/lib/onboarding";
import { saveTracksProfile } from "@/lib/profile";

export async function finishOnboarding(profile: Profile, returnTo: string): Promise<string> {
  const error = await saveTracksProfile(profile);
  if (error) return error;

  refresh();
  redirect(safeOnboardingReturnTo(returnTo), RedirectType.replace);
}
