"use server";

import type { Profile } from "@repo/shared/tracks";
import { refresh } from "next/cache";

import { saveTracksProfile } from "@/lib/profile";

export async function savePersonalization(profile: Profile) {
  const error = await saveTracksProfile(profile);
  if (!error) refresh();
  return error;
}
