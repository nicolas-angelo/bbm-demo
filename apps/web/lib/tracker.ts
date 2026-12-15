import "server-only";

import type { Application, ApplicationSummary } from "@bbm/tracker";
import { auth } from "@clerk/nextjs/server";

export class TrackerError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function trackerRequest<T>(path = "", options: { method?: "POST" | "PUT"; body?: object } = {}): Promise<T> {
  const session = await auth.protect();
  const token = await session.getToken();
  if (!token) throw new TrackerError(401, "Sign in again to use the application tracker.");

  const base = (process.env.TRACKER_API_URL ?? "http://127.0.0.1:3001").replace(/\/$/, "");
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  if (options.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${base}/applications${path}`, {
    method: options.method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  }).catch((error: unknown) => {
    if (
      !(error instanceof TypeError) &&
      !(error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError"))
    ) {
      throw error;
    }
    throw new TrackerError(503, "The application tracker is temporarily unavailable.");
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new TrackerError(response.status, typeof data?.error === "string" ? data.error : "The tracker request failed.");
  }
  return response.json() as Promise<T>;
}

export const listApplications = () => trackerRequest<ApplicationSummary[]>();
export const readApplication = (id: string) => trackerRequest<Application>(`/${encodeURIComponent(id)}`);
export const nextFollowUp = () => trackerRequest<ApplicationSummary | null>("/follow-up");
