import "server-only";

import { auth } from "@clerk/nextjs/server";

export class BackendError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export type BackendOptions = { method?: "POST" | "PUT"; body?: object };

export async function backendRequest<T>(path: string, options: BackendOptions, service: string): Promise<T> {
  const session = await auth.protect();
  const token = await session.getToken();
  if (!token) throw new BackendError(401, `Sign in again to use ${service}.`);

  const base = (process.env.TRACKER_API_URL ?? "http://127.0.0.1:3001").replace(/\/$/, "");
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  if (options.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${base}${path}`, {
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
    throw new BackendError(503, `${service[0].toUpperCase() + service.slice(1)} is temporarily unavailable.`);
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new BackendError(response.status, typeof data?.error === "string" ? data.error : "The request failed.");
  }
  return response.json() as Promise<T>;
}
