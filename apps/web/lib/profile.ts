import "server-only";

import type { Options, Profile } from "@repo/shared/tracks";
import { cache } from "react";

import { BackendError, backendRequest } from "@/lib/backend";

export const getTracksProfile = cache(() =>
  backendRequest<Profile | null>("/tracks/profile", {}, "Tracks personalization"),
);

export function getTracksOptions() {
  return backendRequest<Options>("/tracks/options", {}, "Tracks personalization");
}

export async function saveTracksProfile(profile: Profile) {
  try {
    await backendRequest<{ ok: true }>("/tracks/profile", { method: "PUT", body: profile }, "Tracks personalization");
  } catch (error) {
    if (!(error instanceof BackendError)) throw error;
    if (error.status >= 400 && error.status < 500) return error.message;
    return "Your preferences couldn’t be saved. Try again.";
  }
  return "";
}
