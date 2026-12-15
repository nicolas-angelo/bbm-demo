import "server-only";

import type { Application, ApplicationSummary } from "@repo/shared";

import { backendRequest, type BackendOptions } from "@/lib/backend";

export { BackendError as TrackerError } from "@/lib/backend";

export function trackerRequest<T>(path = "", options: BackendOptions = {}) {
  return backendRequest<T>(`/applications${path}`, options, "the application tracker");
}

export const listApplications = () => trackerRequest<ApplicationSummary[]>();
export const readApplication = (id: string) => trackerRequest<Application>(`/${encodeURIComponent(id)}`);
export const nextFollowUp = () => trackerRequest<ApplicationSummary | null>("/follow-up");
