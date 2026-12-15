import "server-only";

import type { Options, Profile } from "@repo/shared/tracks";
import { cache } from "react";

import { backendRequest } from "@/lib/backend";

export const getTracksProfile = cache(() =>
  backendRequest<Profile | null>("/tracks/profile", {}, "Tracks personalization"),
);

export function getTracksOptions() {
  return backendRequest<Options>("/tracks/options", {}, "Tracks personalization");
}

export function saveTracksProfile(profile: Profile) {
  return backendRequest<{ ok: true }>(
    "/tracks/profile",
    { method: "PUT", body: profile },
    "Tracks personalization",
  );
}
